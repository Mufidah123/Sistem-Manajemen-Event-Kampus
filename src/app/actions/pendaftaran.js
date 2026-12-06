'use server';

import { revalidatePath } from 'next/cache';
import { query, withTransaction } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { UserError, redirectWithError, redirectWithSuccess } from '@/lib/errors';

function newTicketCode(eventId) {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const t = Date.now().toString(36).slice(-4).toUpperCase();
  return `TKT-E${eventId}-${t}${rand}`; // maks. 30 karakter
}

export async function registerEvent(fd) {
  const s = await requireUser();
  const eventId = Number(fd.get('event_id'));
  const back = `/events/${eventId}`;
  try {
    if (s.role !== 'peserta') throw new UserError('Hanya akun peserta yang dapat mendaftar event.');
    await withTransaction(async (c) => {
      // Kunci baris event agar pengecekan kuota aman dari pendaftaran bersamaan
      const ev = (await c.query('SELECT * FROM events WHERE event_id = $1 FOR UPDATE', [eventId])).rows[0];
      if (!ev) throw new UserError('Event tidak ditemukan.');
      if (ev.status_event !== 'dibuka') throw new UserError('Pendaftaran untuk event ini belum/tidak dibuka.');
      if (new Date(ev.tanggal_selesai) < new Date()) throw new UserError('Event ini sudah berakhir.');

      const existing = (
        await c.query('SELECT * FROM pendaftaran WHERE event_id = $1 AND peserta_id = $2', [eventId, s.userId])
      ).rows[0];
      if (existing?.status_pendaftaran === 'terdaftar')
        throw new UserError('Anda sudah terdaftar pada event ini.');

      const { n } = (
        await c.query(
          "SELECT COUNT(*)::int AS n FROM pendaftaran WHERE event_id = $1 AND status_pendaftaran = 'terdaftar'",
          [eventId]
        )
      ).rows[0];
      if (n >= ev.kuota) throw new UserError('Mohon maaf, kuota event sudah penuh.');

      if (existing) {
        await c.query(
          "UPDATE pendaftaran SET status_pendaftaran = 'terdaftar', tanggal_daftar = CURRENT_TIMESTAMP WHERE pendaftaran_id = $1",
          [existing.pendaftaran_id]
        );
      } else {
        await c.query(
          'INSERT INTO pendaftaran (event_id, peserta_id, kode_tiket) VALUES ($1, $2, $3)',
          [eventId, s.userId, newTicketCode(eventId)]
        );
      }
    });
  } catch (e) {
    redirectWithError(back, e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess(back, 'Pendaftaran berhasil! Simpan kode tiket Anda.');
}

export async function cancelRegistration(fd) {
  const s = await requireUser();
  const eventId = Number(fd.get('event_id'));
  const back = `/events/${eventId}`;
  try {
    const [row] = await query(
      `SELECT p.pendaftaran_id, p.status_pendaftaran, e.tanggal_mulai, e.status_event
       FROM pendaftaran p JOIN events e ON e.event_id = p.event_id
       WHERE p.event_id = $1 AND p.peserta_id = $2`,
      [eventId, s.userId]
    );
    if (!row || row.status_pendaftaran !== 'terdaftar') throw new UserError('Pendaftaran tidak ditemukan.');
    if (new Date(row.tanggal_mulai) <= new Date() || row.status_event === 'selesai')
      throw new UserError('Pendaftaran tidak dapat dibatalkan karena event sudah dimulai/selesai.');
    await query("UPDATE pendaftaran SET status_pendaftaran = 'dibatalkan' WHERE pendaftaran_id = $1", [
      row.pendaftaran_id,
    ]);
  } catch (e) {
    redirectWithError(back, e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess(back, 'Pendaftaran berhasil dibatalkan.');
}
