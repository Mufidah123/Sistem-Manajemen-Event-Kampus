import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SignJWT, jwtVerify } from 'jose';
import { SESSION_COOKIE, getSecretKey } from './jwt';

const WEEK = 60 * 60 * 24 * 7;

export async function createSession(user) {
  const token = await new SignJWT({
    uid: user.user_id,
    role: user.role,
    nama: user.nama_lengkap,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: WEEK,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return { userId: payload.uid, role: payload.role, nama: payload.nama };
  } catch {
    return null;
  }
}

export async function requireUser(roles) {
  const session = await getSession();
  if (!session) redirect('/login');
  if (roles && !roles.includes(session.role)) redirect('/');
  return session;
}

export const isManager = (s) => !!s && ['admin', 'penyelenggara'].includes(s.role);
