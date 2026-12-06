'use server';

import { revalidatePath } from 'next/cache';
import { query } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ROLES } from '@/lib/format';
import { UserError, redirectWithError, redirectWithSuccess } from '@/lib/errors';

export async function updateUserRole(fd) {
  const s = await requireUser(['admin']);
  try {
    const id = Number(fd.get('user_id'));
    const role = String(fd.get('role') ?? '');
    if (!ROLES.includes(role)) throw new UserError('Role tidak valid.');
    if (id === s.userId) throw new UserError('Anda tidak dapat mengubah role akun sendiri.');
    const rows = await query(
      'UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 RETURNING user_id',
      [role, id]
    );
    if (!rows.length) throw new UserError('Pengguna tidak ditemukan.');
  } catch (e) {
    redirectWithError('/dashboard/users', e);
  }
  revalidatePath('/dashboard/users');
  redirectWithSuccess('/dashboard/users', 'Role pengguna berhasil diperbarui.');
}
