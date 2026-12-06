import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { SESSION_COOKIE, getSecretKey } from '@/lib/jwt';

export async function middleware(request) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  let payload = null;
  if (token) {
    try {
      const res = await jwtVerify(token, getSecretKey());
      payload = res.payload;
    } catch {
      payload = null;
    }
  }

  if (!payload) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  const isManagerArea =
    pathname.startsWith('/dashboard') || pathname.startsWith('/api/laporan');
  if (isManagerArea && !['admin', 'penyelenggara'].includes(payload.role)) {
    const url = request.nextUrl.clone();
    url.pathname = '/riwayat';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/profile', '/riwayat', '/api/laporan/:path*'],
};
