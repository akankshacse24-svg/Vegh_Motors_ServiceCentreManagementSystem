import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, description, estimated_price AS estimatedPrice
       FROM services
       WHERE is_active = 1
       ORDER BY created_at DESC`
    );

    return NextResponse.json({
      success: true,
      services: rows,
    });
  } catch (error) {
    console.error('Customer services API error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to load services.',
      },
      { status: 500 }
    );
  }
} 