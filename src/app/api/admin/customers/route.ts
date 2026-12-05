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
        c.full_name AS fullName,
        c.email,
        c.phone,
        c.preferred_contact AS preferredContact,
        c.created_at AS createdAt,
        COUNT(DISTINCT b.id) AS totalBookings
      FROM customers c
      LEFT JOIN bookings b ON b.customer_id = c.id
      GROUP BY
        c.id,
        c.full_name,
        c.email,
        c.phone,
        c.preferred_contact,
        c.created_at
      ORDER BY c.created_at DESC`
    );

    return NextResponse.json({
      success: true,
      customers: rows,
    });
  } catch (error) {
    console.error('Admin customers API error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to retrieve customers.' },
      { status: 500 }
    );
  }
}