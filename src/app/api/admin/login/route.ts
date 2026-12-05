
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createAdminSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase()
        : '';

    const password =
      typeof body.password === 'string'
        ? body.password
        : '';

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email and password are required.',
        },
        { status: 400 }
      );
    }

    const [rows]: any = await pool.query(
      `SELECT id, full_name, email, password_hash, role
       FROM admins
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    const admin = rows[0];

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid email or password.',
        },
        { status: 401 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      password,
      admin.password_hash
    );

    if (!passwordMatches || admin.role !== 'admin') {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid email or password.',
        },
        { status: 401 }
      );
    }

    await createAdminSession({
      adminId: admin.id,
      email: admin.email,
      name: admin.full_name,
      role: admin.role,
    });

    return NextResponse.json({
      success: true,
      message: 'Admin login successful.',
    });
  } catch (error) {
    console.error('Admin login error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Something went wrong during admin login.',
      },
      { status: 500 }
    );
  }
}
