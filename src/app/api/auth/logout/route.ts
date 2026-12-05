
import { NextRequest, NextResponse } from 'next/server';
import { deleteSession } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  await deleteSession();

  return NextResponse.redirect(new URL('/login', request.url), {
    status: 303,
  });
}
