'use server';

import { revalidatePath } from 'next/cache';
import { query } from '@/lib/db';
import { requireUser, createSession } from '@/lib/auth';
import { hashPassword, verifyPassword, validatePassword } from '@/lib/password';
import { UserError, redirectWithError, redirectWithSuccess } from '@/lib/errors';

const val = (fd, k) => String(fd.get(k) ?? '').trim();

export async function updateProfile(fd) {
  const s = await requireUser();
  try {
    const nama = val(fd, 'nama_lengkap');
    if (!nama || nama.length > 100) throw new UserError('Nama wajib diisi (maks. 100 karakter).');
    const [u] = await query(
      `UPDATE users
       SET nama_lengkap = $1, nim_nip = $2, no_telepon = $3, instansi_prodi = $4,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $5
       RETURNING user_id, nama_lengkap, role`,
      [nama, val(fd, 'nim_nip') || null, val(fd, 'no_telepon') || null, val(fd, 'instansi_prodi') || null, s.userId]
    );
    await createSession(u);
  } catch (e) {
    const err = e?.code === '23505' ? new UserError('NIM/NIP sudah dipakai pengguna lain.') : e;
    redirectWithError('/profile', err);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess('/profile', 'Profil berhasil diperbarui.');
}

export async function changePassword(fd) {
  const s = await requireUser();
  try {
    const lama = String(fd.get('password_lama') ?? '');
    const baru = String(fd.get('password_baru') ?? '');
    const konf = String(fd.get('konfirmasi') ?? '');
    validatePassword(baru, 'Kata sandi baru');
    if (baru !== konf) throw new UserError('Konfirmasi kata sandi tidak sama.');
    const [u] = await query('SELECT password_hash FROM users WHERE user_id = $1', [s.userId]);
    const ok = await verifyPassword(lama, u?.password_hash);
    if (!ok) throw new UserError('Kata sandi lama salah.');
    const hash = await hashPassword(baru);
    await query('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2', [hash, s.userId]);
  } catch (e) {
    redirectWithError('/profile', e);
  }
  redirectWithSuccess('/profile', 'Kata sandi berhasil diubah.');
}
