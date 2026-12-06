import { query } from './db';

export const MAX_KOMENTAR = 1000;

// Peserta boleh memberi ulasan jika: terdaftar, tercatat hadir, dan event sudah berakhir.
export function canReview(reg, ev, now = new Date()) {
  if (!reg || !ev) return false;
  const selesai = ev.status_event === 'selesai' || new Date(ev.tanggal_selesai) < now;
  return reg.status_pendaftaran === 'terdaftar' && reg.status_kehadiran === 'hadir' && selesai;
}

export async function getRatingSummary(eventId) {
  const rows = await query(
    `SELECT u.rating, COUNT(*)::int AS n
     FROM ulasan u JOIN pendaftaran p ON p.pendaftaran_id = u.pendaftaran_id
     WHERE p.event_id = $1
     GROUP BY u.rating`,
    [eventId]
  );
  const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let count = 0;
  let sum = 0;
  for (const r of rows) {
    dist[r.rating] = r.n;
    count += r.n;
    sum += r.rating * r.n;
  }
  return { count, avg: count ? sum / count : 0, dist };
}

export async function listUlasan(eventId, limit = 50) {
  return query(
    `SELECT u.ulasan_id, u.rating, u.komentar, u.created_at, u.updated_at,
            p.peserta_id, us.nama_lengkap
     FROM ulasan u
     JOIN pendaftaran p ON p.pendaftaran_id = u.pendaftaran_id
     JOIN users us ON us.user_id = p.peserta_id
     WHERE p.event_id = $1
     ORDER BY u.updated_at DESC
     LIMIT ${Number(limit)}`,
    [eventId]
  );
}
