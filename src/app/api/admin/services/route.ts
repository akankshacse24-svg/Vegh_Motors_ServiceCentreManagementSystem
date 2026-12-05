
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import pool from '@/lib/db';
import { getAdminSession } from '@/lib/auth';

// GET: Retrieve all services
export async function GET() {
  try {
    const admin = await getAdminSession();

    if (!admin || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized access' },
        { status: 401 }
      );
    }

    const [rows] = await pool.execute(
      `SELECT
        id,
        name,
        description,
        estimated_price AS estimatedPrice,
        is_active AS isActive,
        created_at AS createdAt
       FROM services
       ORDER BY created_at DESC`
    );

    return NextResponse.json({
      success: true,
      services: rows,
    });
  } catch (error) {
    console.error('Fetch services error:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch services' },
      { status: 500 }
    );
  }
}

// POST: Add a new service
export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminSession();

    if (!admin || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized access' },
        { status: 401 }
      );
    }

    const body = await request.json();

    const name =
      typeof body.name === 'string' ? body.name.trim() : '';

    const description =
      typeof body.description === 'string'
        ? body.description.trim()
        : null;

    const estimatedPrice =
      body.estimatedPrice === '' ||
      body.estimatedPrice === null ||
      body.estimatedPrice === undefined
        ? null
        : Number(body.estimatedPrice);

    if (!name) {
      return NextResponse.json(
        { success: false, message: 'Service name is required' },
        { status: 400 }
      );
    }

    if (
      estimatedPrice !== null &&
      (!Number.isFinite(estimatedPrice) || estimatedPrice < 0)
    ) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid estimated price' },
        { status: 400 }
      );
    }

    const id = randomUUID();

    await pool.execute(
      `INSERT INTO services
        (id, name, description, estimated_price, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [id, name, description, estimatedPrice, 1]
    );

    return NextResponse.json({
      success: true,
      message: 'Service added successfully',
      service: {
        id,
        name,
        description,
        estimatedPrice,
        isActive: 1,
      },
    });
  } catch (error) {
    console.error('Add service error:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to add service' },
      { status: 500 }
    );
  }
}

// PATCH: Edit a service or change its active status
export async function PATCH(request: NextRequest) {
  try {
    const admin = await getAdminSession();

    if (!admin || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized access' },
        { status: 401 }
      );
    }

    const body = await request.json();

    const id = typeof body.id === 'string' ? body.id.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim() : '';

    const description =
      typeof body.description === 'string'
        ? body.description.trim()
        : null;

    const estimatedPrice =
      body.estimatedPrice === '' ||
      body.estimatedPrice === null ||
      body.estimatedPrice === undefined
        ? null
        : Number(body.estimatedPrice);

    const isActive =
      body.isActive === true || body.isActive === 1 ? 1 : 0;

    if (!id || !name) {
      return NextResponse.json(
        { success: false, message: 'Service ID and name are required' },
        { status: 400 }
      );
    }

    if (
      estimatedPrice !== null &&
      (!Number.isFinite(estimatedPrice) || estimatedPrice < 0)
    ) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid estimated price' },
        { status: 400 }
      );
    }

    const [result] = await pool.execute(
      `UPDATE services
       SET name = ?,
           description = ?,
           estimated_price = ?,
           is_active = ?
       WHERE id = ?`,
      [name, description, estimatedPrice, isActive, id]
    );

    const affectedRows = (result as { affectedRows: number }).affectedRows;

    if (affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Service not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Service updated successfully',
    });
  } catch (error) {
    console.error('Update service error:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to update service' },
      { status: 500 }
    );
  }
}
