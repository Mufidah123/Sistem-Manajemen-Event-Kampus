'use server';

import { revalidatePath } from 'next/cache';
import { query } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { canReview, MAX_KOMENTAR } from '@/lib/ulasan';
import { UserError, redirectWithError, redirectWithSuccess } from '@/lib/errors';

// Data pendaftaran peserta + event yang dibutuhkan untuk memeriksa hak memberi ulasan
async function getMyRegistration(eventId, userId) {
  const [row] = await query(
    `SELECT p.pendaftaran_id, p.status_pendaftaran, h.status_kehadiran,
            e.status_event, e.tanggal_selesai
     FROM pendaftaran p
     JOIN events e ON e.event_id = p.event_id
     LEFT JOIN kehadiran h ON h.pendaftaran_id = p.pendaftaran_id
     WHERE p.event_id = $1 AND p.peserta_id = $2`,
    [eventId, userId]
  );
  return row || null;
}

export async function saveUlasan(fd) {
  const s = await requireUser(['peserta']);
  const eventId = Number(fd.get('event_id'));
  const back = `/events/${eventId}`;
  try {
    const rating = Number(fd.get('rating'));
    const komentar = String(fd.get('komentar') ?? '').trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new UserError('Pilih rating 1 sampai 5 bintang.');
    if (komentar.length > MAX_KOMENTAR) throw new UserError(`Ulasan maksimal ${MAX_KOMENTAR} karakter.`);

    const reg = await getMyRegistration(eventId, s.userId);
    if (!canReview(reg, reg))
      throw new UserError('Ulasan hanya dapat diberikan oleh peserta yang hadir setelah event selesai.');

    await query(
      `INSERT INTO ulasan (pendaftaran_id, rating, komentar)
       VALUES ($1, $2, $3)
       ON CONFLICT (pendaftaran_id) DO UPDATE SET
         rating = EXCLUDED.rating,
         komentar = EXCLUDED.komentar,
         updated_at = CURRENT_TIMESTAMP`,
      [reg.pendaftaran_id, rating, komentar || null]
    );
  } catch (e) {
    redirectWithError(back, e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess(back, 'Terima kasih, ulasan Anda tersimpan.');
}

export async function deleteUlasan(fd) {
  const s = await requireUser(['peserta']);
  const eventId = Number(fd.get('event_id'));
  const back = `/events/${eventId}`;
  try {
    await query(
      `DELETE FROM ulasan
       WHERE pendaftaran_id IN (
         SELECT pendaftaran_id FROM pendaftaran WHERE event_id = $1 AND peserta_id = $2
       )`,
      [eventId, s.userId]
    );
  } catch (e) {
    redirectWithError(back, e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess(back, 'Ulasan Anda dihapus.');
}
