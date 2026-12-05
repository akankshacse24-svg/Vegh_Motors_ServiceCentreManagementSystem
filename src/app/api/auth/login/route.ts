
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { createSession } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase()
        : '';

    const password =
      typeof body.password === 'string' ? body.password : '';

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 150 ||
      password.length === 0 ||
      password.length > 72
    ) {
      return NextResponse.json(
        { success: false, message: 'Enter valid login details.' },
        { status: 400 }
      );
    }

    const [rows] = await pool.execute(
      `SELECT id, full_name, email, password_hash
       FROM customers
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    const customers = rows as {
      id: string;
      full_name: string;
      email: string;
      password_hash: string;
    }[];

    if (customers.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const customer = customers[0];

    const passwordMatches = await bcrypt.compare(
      password,
      customer.password_hash
    );

    if (!passwordMatches) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    await createSession({
      customerId: customer.id,
      email: customer.email,
      name: customer.full_name,
    });

    return NextResponse.json({
      success: true,
      message: 'Login successful!',
    });
  } catch (error) {
    console.error('Login error:', error);

    return NextResponse.json(
      { success: false, message: 'Login failed. Please try again.' },
      { status: 500 }
    );
  }
}
