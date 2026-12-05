import { NextResponse } from 'next/server';
import { deleteAdminSession } from '@/lib/auth';

export async function POST() {
  try {
    await deleteAdminSession();

    return NextResponse.json({
      success: true,
      message: 'Admin logged out successfully.',
    });
  } catch (error) {
    console.error('Admin logout error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Logout failed.',
      },
      { status: 500 }
    );
  }
}
