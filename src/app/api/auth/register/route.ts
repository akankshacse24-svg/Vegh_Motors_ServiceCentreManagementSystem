
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import pool from '@/lib/db';
import { createSession } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const name =
      typeof body.name === 'string' ? body.name.trim() : '';

    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase()
        : '';

    const phone =
      typeof body.phone === 'string' ? body.phone.trim() : '';

    const password =
      typeof body.password === 'string' ? body.password : '';

    const contact =
      typeof body.preferredContact === 'string'
        ? body.preferredContact
        : 'WhatsApp';

    // Validate customer details
    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid full name.' },
        { status: 400 }
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 150
    ) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid email address.' },
        { status: 400 }
      );
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    if (password.length < 8 || password.length > 72) {
      return NextResponse.json(
        { success: false, message: 'Password must contain 8 to 72 characters.' },
        { status: 400 }
      );
    }

    if (!['Phone', 'WhatsApp', 'Email'].includes(contact)) {
      return NextResponse.json(
        { success: false, message: 'Select a valid contact method.' },
        { status: 400 }
      );
    }

    // Hash the password before storing it
    const passwordHash = await bcrypt.hash(password, 12);

    const customerId = randomUUID();

    // Save customer in MySQL
    await pool.execute(
      `INSERT INTO customers
       (id, full_name, email, phone, password_hash, preferred_contact)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        customerId,
        name,
        email,
        phone,
        passwordHash,
        contact,
      ]
    );

    // Automatically log in the newly registered customer
    await createSession({
      customerId,
      email,
      name,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Account created successfully!',
      },
      { status: 201 }
    );
  } catch (error) {
    const dbError = error as { code?: string };

    if (dbError.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        {
          success: false,
          message: 'An account with this email already exists.',
        },
        { status: 409 }
      );
    }

    console.error('Registration error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Registration failed. Please try again.',
      },
      { status: 500 }
    );
  }
}
