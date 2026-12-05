import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminSession } from '@/lib/auth';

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

    const { status, adminResponse } = body;

    const allowedStatuses = [
      'OPEN',
      'IN_PROGRESS',
      'RESOLVED',
    ];

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid complaint status.' },
        { status: 400 }
      );
    }

    if (
      adminResponse !== undefined &&
      adminResponse !== null &&
      typeof adminResponse !== 'string'
    ) {
      return NextResponse.json(
        { success: false, message: 'Invalid admin response.' },
        { status: 400 }
      );
    }

    const responseText =
      typeof adminResponse === 'string'
        ? adminResponse.trim()
        : null;

    const [result]: any = await pool.execute(
      `UPDATE complaints
       SET status = ?,
           admin_response = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [status, responseText, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Complaint not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Complaint updated successfully.',
    });

  } catch (error) {
    console.error('Complaint update API error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to update complaint.' },
      { status: 500 }
    );
  }
} 