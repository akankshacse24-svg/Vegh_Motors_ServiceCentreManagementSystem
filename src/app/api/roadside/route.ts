
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import type { RowDataPacket } from 'mysql2';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export const runtime = 'nodejs';

// GET: Load the customer's phone number and registered motorcycles.
export async function GET() {
  try {
    const customer = await getSession();

    if (!customer) {
      return NextResponse.json(
        { success: false, message: 'Please log in first.' },
        { status: 401 }
      );
    }

    const [customerRows] = await pool.execute<RowDataPacket[]>(
      `SELECT phone FROM customers WHERE id = ? LIMIT 1`,
      [customer.customerId]
    );

    if (customerRows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Customer account not found.' },
        { status: 404 }
      );
    }

    const [motorcycles] = await pool.execute<RowDataPacket[]>(
      `SELECT
        id,
        manufacturer,
        model,
        registration_number AS registrationNumber
       FROM motorcycles
       WHERE customer_id = ?
       ORDER BY created_at DESC`,
      [customer.customerId]
    );

    return NextResponse.json({
      success: true,
      phone: customerRows[0].phone,
      motorcycles,
    });
  } catch (error) {
    console.error('Roadside information retrieval error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to load roadside assistance details.' },
      { status: 500 }
    );
  }
}

// POST: Create a standalone roadside assistance request.
export async function POST(request: NextRequest) {
  const customer = await getSession();

  if (!customer) {
    return NextResponse.json(
      { success: false, message: 'Please log in first.' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const motorcycleId =
      typeof body.motorcycleId === 'string'
        ? body.motorcycleId.trim()
        : '';

    const location =
      typeof body.location === 'string'
        ? body.location.trim()
        : '';

    const issueDescription =
      typeof body.issueDescription === 'string'
        ? body.issueDescription.trim()
        : '';

    const contactPhone =
      typeof body.contactPhone === 'string'
        ? body.contactPhone.trim()
        : '';

    if (
      location.length < 5 ||
      location.length > 1000 ||
      issueDescription.length < 10 ||
      issueDescription.length > 5000 ||
      !/^[6-9]\d{9}$/.test(contactPhone)
    ) {
      return NextResponse.json(
        { success: false, message: 'Please provide valid roadside assistance details.' },
        { status: 400 }
      );
    }

    // Verify that the selected motorcycle belongs to this customer.
    if (motorcycleId) {
      const [motorcycleRows] = await pool.execute<RowDataPacket[]>(
        `SELECT id
         FROM motorcycles
         WHERE id = ? AND customer_id = ?
         LIMIT 1`,
        [motorcycleId, customer.customerId]
      );

      if (motorcycleRows.length === 0) {
        return NextResponse.json(
          { success: false, message: 'Invalid motorcycle selection.' },
          { status: 400 }
        );
      }
    }

    const requestId = randomUUID();

    await pool.execute(
      `INSERT INTO roadside_requests
       (id, customer_id, motorcycle_id, location,
        issue_description, contact_phone, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        requestId,
        customer.customerId,
        motorcycleId || null,
        location,
        issueDescription,
        contactPhone,
        'REQUEST_RECEIVED',
      ]
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Roadside assistance request submitted successfully.',
        request: {
          id: requestId,
          status: 'REQUEST_RECEIVED',
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Roadside request submission error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to submit roadside assistance request.' },
      { status: 500 }
    );
  }
}
