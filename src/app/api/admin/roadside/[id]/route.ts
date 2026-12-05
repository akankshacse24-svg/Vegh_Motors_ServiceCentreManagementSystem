import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminSession } from '@/lib/auth';

export const runtime = 'nodejs';

const allowedStatuses = [
  'REQUEST_RECEIVED',
  'ASSIGNED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession();

    if (!admin || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized access.' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const status =
      typeof body.status === 'string' ? body.status.trim() : '';

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid roadside request status.' },
        { status: 400 }
      );
    }

    const [result]: any = await pool.execute(
      `UPDATE roadside_requests
       SET status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [status, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Roadside request not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Roadside request status updated successfully.',
    });
  } catch (error) {
    console.error('Roadside request status update error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to update roadside request status.' },
      { status: 500 }
    );
  }
}