import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminSession } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession();

    if (!admin || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized access.' },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Fetch customer information.
    const [customerRows] = await pool.execute(
      `SELECT
        id,
        full_name AS fullName,
        email,
        phone,
        preferred_contact AS preferredContact,
        created_at AS createdAt
       FROM customers
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    const customer = (customerRows as any[])[0];

    if (!customer) {
      return NextResponse.json(
        { success: false, message: 'Customer not found.' },
        { status: 404 }
      );
    }

    // Fetch customer's motorcycles.
    const [motorcycleRows] = await pool.execute(
      `SELECT
        id,
        manufacturer,
        model,
        registration_number AS registrationNumber,
        manufacture_year AS manufactureYear,
        fuel_type AS fuelType,
        odometer,
        created_at AS createdAt
       FROM motorcycles
       WHERE customer_id = ?
       ORDER BY created_at DESC`,
      [id]
    );

    // Fetch customer's booking history.
    const [bookingRows] = await pool.execute(
      `SELECT
        id,
        reference_number AS referenceNumber,
        manufacturer,
        motorcycle_model AS motorcycleModel,
        registration_number AS registrationNumber,
        service_type AS serviceType,
        issue_description AS issueDescription,
        preferred_date AS preferredDate,
        preferred_time AS preferredTime,
        status,
        estimated_cost AS estimatedCost,
        final_cost AS finalCost,
        customer_approval AS customerApproval,
        created_at AS createdAt
       FROM bookings
       WHERE customer_id = ?
       ORDER BY created_at DESC`,
      [id]
    );

    return NextResponse.json({
      success: true,
      customer,
      motorcycles: motorcycleRows,
      bookings: bookingRows,
    });
  } catch (error) {
    console.error('Customer profile API error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to retrieve customer profile.' },
      { status: 500 }
    );
  }
}
