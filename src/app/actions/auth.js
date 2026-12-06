'use server';

import { redirect } from 'next/navigation';
import { query } from '@/lib/db';
import { createSession, destroySession } from '@/lib/auth';
import { UserError, redirectWithError } from '@/lib/errors';
import { safeNext } from '@/lib/format';
import { hashPassword, verifyPassword, validatePassword } from '@/lib/password';

const val = (fd, k) => String(fd.get(k) ?? '').trim();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function login(fd) {
  const email = val(fd, 'email').toLowerCase();
  const password = String(fd.get('password') ?? '');
  const next = safeNext(val(fd, 'next'));
  const back = '/login' + (next ? `?next=${encodeURIComponent(next)}` : '');
  let role = 'peserta';

  try {
    if (!email || !password) throw new UserError('Email dan kata sandi wajib diisi.');
    const [u] = await query(
      'SELECT user_id, nama_lengkap, password_hash, role FROM users WHERE LOWER(email) = $1',
      [email]
    );
    const ok = await verifyPassword(password, u?.password_hash);
    if (!ok) throw new UserError('Email atau kata sandi salah.');
    role = u.role;
    await createSession(u);
  } catch (e) {
    redirectWithError(back, e);
  }

  redirect(next || (['admin', 'penyelenggara'].includes(role) ? '/dashboard' : '/events'));
}

export async function register(fd) {
  const f = {
    nama: val(fd, 'nama_lengkap'),
    email: val(fd, 'email').toLowerCase(),
    password: String(fd.get('password') ?? ''),
    konfirmasi: String(fd.get('konfirmasi') ?? ''),
    nim: val(fd, 'nim_nip') || null,
    telp: val(fd, 'no_telepon') || null,
    prodi: val(fd, 'instansi_prodi') || null,
  };

  try {
    if (!f.nama || f.nama.length > 100) throw new UserError('Nama lengkap wajib diisi (maks. 100 karakter).');
    if (!EMAIL_RE.test(f.email)) throw new UserError('Format email tidak valid.');
    validatePassword(f.password);
    if (f.password !== f.konfirmasi) throw new UserError('Konfirmasi kata sandi tidak sama.');

    const hash = await hashPassword(f.password);
    const [u] = await query(
      `INSERT INTO users (nama_lengkap, email, password_hash, nim_nip, no_telepon, instansi_prodi, role)
       VALUES ($1, $2, $3, $4, $5, $6, 'peserta')
       RETURNING user_id, nama_lengkap, role`,
      [f.nama, f.email, hash, f.nim, f.telp, f.prodi]
    );
    await createSession(u);
  } catch (e) {
    let err = e;
    if (e?.code === '23505') {
      err = new UserError(
        String(e.constraint || '').includes('nim')
          ? 'NIM/NIP sudah terdaftar.'
          : 'Email sudah terdaftar.'
      );
    }
    redirectWithError('/register', err);
  }

  redirect('/events');
}

export async function logout() {
  await destroySession();
  redirect('/');
}
