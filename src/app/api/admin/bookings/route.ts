
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import pool from '@/lib/db';
import { getAdminSession } from '@/lib/auth';

export const runtime = 'nodejs';

const allowedStatuses = [
  'REQUEST_RECEIVED',
  'APPOINTMENT_CONFIRMED',
  'INSPECTION_IN_PROGRESS',
  'ESTIMATE_SHARED',
  'WORK_IN_PROGRESS',
  'READY_FOR_DELIVERY',
  'COMPLETED',
  'CANCELLED',
];

// GET: Retrieve all bookings for the admin dashboard.
export async function GET() {
  try {
    const admin = await getAdminSession();

    if (!admin || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized access.' },
        { status: 401 }
      );
    }

    const [rows] = await pool.execute(
      `SELECT
        b.id,
        b.reference_number AS referenceNumber,
        b.customer_id AS customerId,
        c.full_name AS customerName,
        c.email AS customerEmail,
        c.phone AS customerPhone,
        b.manufacturer,
        b.motorcycle_model AS motorcycleModel,
        b.registration_number AS registrationNumber,
        b.service_type AS serviceType,
        b.issue_description AS issueDescription,
        b.preferred_date AS preferredDate,
        b.preferred_time AS preferredTime,
        b.pickup_drop_required AS pickupDropRequired,
        b.roadside_assistance_required AS roadsideAssistanceRequired,
        b.status,
        b.customer_approval AS customerApproval,
        b.estimated_cost AS estimatedCost,
        b.final_cost AS finalCost,
        b.created_at AS createdAt
       FROM bookings b
       INNER JOIN customers c ON b.customer_id = c.id
       ORDER BY b.created_at DESC`
    );

    return NextResponse.json({
      success: true,
      bookings: rows,
    });
  } catch (error) {
    console.error('Admin bookings retrieval error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to retrieve bookings.' },
      { status: 500 }
    );
  }
}

// PATCH: Update a booking's status.
export async function PATCH(request: NextRequest) {
  const admin = await getAdminSession();

  if (!admin || admin.role !== 'admin') {
    return NextResponse.json(
      { success: false, message: 'Unauthorized access.' },
      { status: 401 }
    );
  }

  let connection;

  try {
    const body = await request.json();

    const bookingId =
      typeof body.bookingId === 'string' ? body.bookingId.trim() : '';

    const newStatus =
      typeof body.status === 'string' ? body.status.trim() : '';

    if (!bookingId || !allowedStatuses.includes(newStatus)) {
      return NextResponse.json(
        { success: false, message: 'Invalid booking ID or status.' },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [bookingRows] = await connection.execute(
      `SELECT id, status FROM bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bookingId]
    );

    const bookings = bookingRows as { id: string; status: string }[];

    if (bookings.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        { success: false, message: 'Booking not found.' },
        { status: 404 }
      );
    }

    const previousStatus = bookings[0].status;

    if (previousStatus === newStatus) {
      await connection.rollback();

      return NextResponse.json({
        success: true,
        message: 'Booking already has this status.',
      });
    }

    await connection.execute(
      `UPDATE bookings SET status = ? WHERE id = ?`,
      [newStatus, bookingId]
    );

    await connection.execute(
      `INSERT INTO booking_status_history
       (id, booking_id, previous_status, new_status, changed_by, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        randomUUID(),
        bookingId,
        previousStatus,
        newStatus,
        'ADMIN',
        `Status updated by admin ${admin.email}.`,
      ]
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: 'Booking status updated successfully.',
      status: newStatus,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error('Admin booking update error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to update booking status.' },
      { status: 500 }
    );
  } finally {
    connection?.release();
  }
}
