import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminSession } from '@/lib/auth';

export const runtime = 'nodejs';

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
        rr.id,
        rr.customer_id AS customerId,
        rr.motorcycle_id AS motorcycleId,
        rr.location,
        rr.issue_description AS issueDescription,
        rr.contact_phone AS contactPhone,
        rr.status,
        rr.created_at AS createdAt,
        rr.updated_at AS updatedAt,
        cu.full_name AS customerName,
        cu.email AS customerEmail,
        m.manufacturer AS motorcycleManufacturer,
        m.model AS motorcycleModel,
        m.registration_number AS registrationNumber
      FROM roadside_requests rr
      JOIN customers cu ON rr.customer_id = cu.id
      LEFT JOIN motorcycles m ON rr.motorcycle_id = m.id
      ORDER BY rr.created_at DESC`
    );

    return NextResponse.json({
      success: true,
      requests: rows,
    });
  } catch (error) {
    console.error('Admin roadside requests API error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to retrieve roadside requests.',
      },
      { status: 500 }
    );
  }
}