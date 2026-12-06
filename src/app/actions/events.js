'use server';

import { revalidatePath } from 'next/cache';
import { query, withTransaction } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { assertCanManage } from '@/lib/events';
import { UserError, redirectWithError, redirectWithSuccess } from '@/lib/errors';
import { STATUS_EVENT } from '@/lib/format';

function parseEventForm(fd) {
  const g = (k) => String(fd.get(k) ?? '').trim();
  const d = {
    judul_event: g('judul_event'),
    kategori_id: Number(g('kategori_id')),
    deskripsi: g('deskripsi'),
    lokasi: g('lokasi'),
    tanggal_mulai: g('tanggal_mulai'),
    tanggal_selesai: g('tanggal_selesai'),
    kuota: Number(g('kuota')),
    status_event: g('status_event') || 'draft',
  };
  if (!d.judul_event || d.judul_event.length > 150)
    throw new UserError('Judul event wajib diisi (maks. 150 karakter).');
  if (!Number.isInteger(d.kategori_id) || d.kategori_id < 1)
    throw new UserError('Kategori event wajib dipilih.');
  if (!d.deskripsi) throw new UserError('Deskripsi wajib diisi.');
  if (!d.lokasi || d.lokasi.length > 150) throw new UserError('Lokasi wajib diisi (maks. 150 karakter).');
  if (!d.tanggal_mulai || !d.tanggal_selesai) throw new UserError('Tanggal mulai dan selesai wajib diisi.');
  if (new Date(d.tanggal_selesai) < new Date(d.tanggal_mulai))
    throw new UserError('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.');
  if (!Number.isInteger(d.kuota) || d.kuota < 1) throw new UserError('Kuota harus berupa angka minimal 1.');
  if (!STATUS_EVENT.includes(d.status_event)) throw new UserError('Status event tidak valid.');
  return d;
}

export async function createEvent(fd) {
  const s = await requireUser(['admin', 'penyelenggara']);
  try {
    const d = parseEventForm(fd);
    let penyId = s.userId;
    if (s.role === 'admin' && fd.get('penyelenggara_id')) penyId = Number(fd.get('penyelenggara_id'));
    await query(
      `INSERT INTO events (penyelenggara_id, kategori_id, judul_event, deskripsi, lokasi,
                           tanggal_mulai, tanggal_selesai, kuota, status_event)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [penyId, d.kategori_id, d.judul_event, d.deskripsi, d.lokasi, d.tanggal_mulai, d.tanggal_selesai, d.kuota, d.status_event]
    );
  } catch (e) {
    redirectWithError('/dashboard/events/new', e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess('/dashboard/events', 'Event baru berhasil ditambahkan.');
}

export async function updateEvent(fd) {
  const s = await requireUser(['admin', 'penyelenggara']);
  const id = Number(fd.get('event_id'));
  try {
    const ev = await assertCanManage(id, s);
    const d = parseEventForm(fd);
    if (d.kuota < ev.terdaftar)
      throw new UserError(`Kuota tidak boleh lebih kecil dari jumlah peserta terdaftar (${ev.terdaftar}).`);
    await query(
      `UPDATE events SET kategori_id=$1, judul_event=$2, deskripsi=$3, lokasi=$4,
              tanggal_mulai=$5, tanggal_selesai=$6, kuota=$7, status_event=$8,
              updated_at=CURRENT_TIMESTAMP
       WHERE event_id=$9`,
      [d.kategori_id, d.judul_event, d.deskripsi, d.lokasi, d.tanggal_mulai, d.tanggal_selesai, d.kuota, d.status_event, id]
    );
  } catch (e) {
    redirectWithError(`/dashboard/events/${id}/edit`, e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess('/dashboard/events', 'Event berhasil diperbarui.');
}

export async function setEventStatus(fd) {
  const s = await requireUser(['admin', 'penyelenggara']);
  const id = Number(fd.get('event_id'));
  const status = String(fd.get('status') ?? '');
  try {
    await assertCanManage(id, s);
    if (!STATUS_EVENT.includes(status)) throw new UserError('Status event tidak valid.');
    await query('UPDATE events SET status_event=$1, updated_at=CURRENT_TIMESTAMP WHERE event_id=$2', [status, id]);
  } catch (e) {
    redirectWithError('/dashboard/events', e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess('/dashboard/events', 'Status event diperbarui.');
}

export async function deleteEvent(fd) {
  const s = await requireUser(['admin', 'penyelenggara']);
  const id = Number(fd.get('event_id'));
  try {
    await assertCanManage(id, s);
    await withTransaction(async (c) => {
      await c.query('DELETE FROM pendaftaran WHERE event_id = $1', [id]); // kehadiran ikut terhapus (CASCADE)
      await c.query('DELETE FROM events WHERE event_id = $1', [id]);
    });
  } catch (e) {
    redirectWithError('/dashboard/events', e);
  }
  revalidatePath('/', 'layout');
  redirectWithSuccess('/dashboard/events', 'Event berhasil dihapus.');
}
