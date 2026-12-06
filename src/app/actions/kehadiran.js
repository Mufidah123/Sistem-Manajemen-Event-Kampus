'use server';

import { revalidatePath } from 'next/cache';
import { query } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { assertCanManage } from '@/lib/events';
import { upsertKehadiran, checkinTicket } from '@/lib/kehadiran';
import { UserError, redirectWithError, redirectWithSuccess } from '@/lib/errors';

export async function markAttendance(fd) {
  const s = await requireUser(['admin', 'penyelenggara']);
  const eventId = Number(fd.get('event_id'));
  const back = `/dashboard/events/${eventId}/peserta`;
  try {
    await assertCanManage(eventId, s);
    const pid = Number(fd.get('pendaftaran_id'));
    const status = String(fd.get('status') ?? '');
    const ket = String(fd.get('keterangan') ?? '').trim().slice(0, 255) || null;
    if (!['hadir', 'tidak_hadir'].includes(status)) throw new UserError('Status kehadiran tidak valid.');

    const [p] = await query(
      'SELECT status_pendaftaran FROM pendaftaran WHERE pendaftaran_id = $1 AND event_id = $2',
      [pid, eventId]
    );
    if (!p) throw new UserError('Data pendaftaran tidak ditemukan.');
    if (p.status_pendaftaran !== 'terdaftar') throw new UserError('Pendaftaran ini sudah dibatalkan.');

    await upsertKehadiran(pid, s.userId, status, ket);
  } catch (e) {
    redirectWithError(back, e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess(back, 'Kehadiran berhasil dicatat.');
}

// Check-in manual dengan mengetik kode tiket (cadangan bila kamera tidak bisa dipakai)
export async function checkinByTicket(fd) {
  const s = await requireUser(['admin', 'penyelenggara']);
  const eventId = Number(fd.get('event_id'));
  const back = `/dashboard/events/${eventId}/peserta`;
  let msg = '';
  try {
    await assertCanManage(eventId, s);
    const { nama, already } = await checkinTicket(eventId, fd.get('kode_tiket'), s.userId);
    msg = already ? `${nama} sudah check-in sebelumnya.` : `Check-in berhasil: ${nama}.`;
  } catch (e) {
    redirectWithError(back, e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess(back, msg);
}

// Dipanggil pemindai QR (tanpa redirect agar kamera tetap berjalan untuk peserta berikutnya)
export async function scanCheckin(eventId, kode) {
  const s = await requireUser(['admin', 'penyelenggara']);
  try {
    const id = Number(eventId);
    await assertCanManage(id, s);
    const { nama, already } = await checkinTicket(id, kode, s.userId, 'Check-in melalui pemindaian QR Code.');
    revalidatePath('/', 'layout');
    return {
      ok: true,
      already,
      nama,
      message: already ? `${nama} sudah check-in sebelumnya.` : `Check-in berhasil: ${nama}.`,
    };
  } catch (e) {
    if (e instanceof UserError) return { ok: false, message: e.message };
    console.error(e);
    return { ok: false, message: 'Terjadi kesalahan pada server. Silakan coba lagi.' };
  }
}
