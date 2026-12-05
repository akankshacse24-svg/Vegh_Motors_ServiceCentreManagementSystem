
import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import pool from '@/lib/db';
import { getAdminSession } from '@/lib/auth';

export const runtime = 'nodejs';

const allowedSettings = [
  'name',
  'tagline',
  'address',
  'phone',
  'whatsapp',
  'email',
  'hours',
  'landmark',
  'mapQuery',
];

export async function GET() {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT setting_key, setting_value FROM website_settings'
    );

    const settings: Record<string, string> = {};

    for (const row of rows) {
      settings[row.setting_key] = row.setting_value ?? '';
    }

    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Load website settings error:', error);

    return NextResponse.json(
      { message: 'Failed to load website settings' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const settings = body.settings;

    if (
      !settings ||
      typeof settings !== 'object' ||
      Array.isArray(settings)
    ) {
      return NextResponse.json(
        { message: 'Invalid settings data' },
        { status: 400 }
      );
    }

    for (const key of allowedSettings) {
      if (settings[key] === undefined) continue;

      if (
        typeof settings[key] !== 'string' ||
        settings[key].length > 5000
      ) {
        return NextResponse.json(
          { message: `Invalid value for ${key}` },
          { status: 400 }
        );
      }

      await pool.execute(
        `INSERT INTO website_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE
         setting_value = VALUES(setting_value)`,
        [key, settings[key]]
      );
    }

    return NextResponse.json({
      message: 'Website settings updated successfully',
    });
  } catch (error) {
    console.error('Update website settings error:', error);

    return NextResponse.json(
      { message: 'Failed to update website settings' },
      { status: 500 }
    );
  }
}
