import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminSession } from '@/lib/auth';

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
        c.id,
        c.subject,
        c.description,
        c.status,
        c.admin_response AS adminResponse,
        c.created_at AS createdAt,
        c.updated_at AS updatedAt,
        c.customer_id AS customerId,
        c.booking_id AS bookingId,
        cu.full_name AS customerName,
        cu.email AS customerEmail,
        cu.phone AS customerPhone
      FROM complaints c
      JOIN customers cu ON c.customer_id = cu.id
      ORDER BY c.created_at DESC`
    );

    return NextResponse.json({
      success: true,
      complaints: rows,
    });
  } catch (error) {
    console.error('Admin complaints API error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to retrieve complaints.' },
      { status: 500 }
    );
  }
} 