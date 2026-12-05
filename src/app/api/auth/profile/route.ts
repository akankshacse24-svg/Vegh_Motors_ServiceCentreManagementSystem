
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please log in first.' },
        { status: 401 }
      );
    }

    const [rows] = await pool.execute(
      `SELECT full_name, email, phone, preferred_contact
       FROM customers
       WHERE id = ?
       LIMIT 1`,
      [session.customerId]
    );

    const customers = rows as {
      full_name: string;
      email: string;
      phone: string;
      preferred_contact: string;
    }[];

    if (customers.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Customer account not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      customer: {
        name: customers[0].full_name,
        email: customers[0].email,
        phone: customers[0].phone,
        preferredContact: customers[0].preferred_contact,
      },
    });
  } catch (error) {
    console.error('Profile fetch error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to load customer profile.' },
      { status: 500 }
    );
  }
}
