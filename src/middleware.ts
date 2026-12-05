import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('vegh_admin_session')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  try {
    const secret = process.env.AUTH_SECRET;

    if (!secret || secret.length < 32) {
      throw new Error('Invalid authentication secret');
    }

    const secretKey = new TextEncoder().encode(secret);

    const { payload } = await jwtVerify(token, secretKey);

    if (
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.role !== 'string' ||
      payload.role !== 'admin'
    ) {
      throw new Error('Invalid admin session');
    }

    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(
      new URL('/admin', request.url)
    );

    response.cookies.delete('vegh_admin_session');

    return response;
  }
}

export const config = {
  matcher: ['/admin/:path+'],
};
