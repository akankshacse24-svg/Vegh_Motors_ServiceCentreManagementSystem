import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const [rows] = await pool.query(
      'SELECT DATABASE() AS databaseName'
    );

    return NextResponse.json({
      success: true,
      message: 'MySQL connected successfully!',
      database: rows,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Database connection failed. Check server configuration.',
      },
      { status: 500 }
    );
  }
}