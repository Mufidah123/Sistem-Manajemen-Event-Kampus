import { query } from './db';
import { UserError } from './errors';

const UPSERT = `
  INSERT INTO kehadiran (pendaftaran_id, diverifikasi_oleh, status_kehadiran, waktu_checkin, keterangan)
  VALUES ($1, $2, $3::varchar, CASE WHEN $3::varchar = 'hadir' THEN CURRENT_TIMESTAMP ELSE NULL END, $4)
  ON CONFLICT (pendaftaran_id) DO UPDATE SET
    diverifikasi_oleh = EXCLUDED.diverifikasi_oleh,
    status_kehadiran  = EXCLUDED.status_kehadiran,
    waktu_checkin     = EXCLUDED.waktu_checkin,
    keterangan        = EXCLUDED.keterangan`;

export function upsertKehadiran(pendaftaranId, verifierId, status, keterangan = null) {
  return query(UPSERT, [pendaftaranId, verifierId, status, keterangan]);
}

// Check-in berdasarkan kode tiket (isi QR Code). Dipakai oleh form manual maupun pemindai QR.
// Mengembalikan { nama, already }; melempar UserError bila tiket tidak valid.
export async function checkinTicket(eventId, kodeMentah, verifierId, keterangan = 'Check-in melalui kode tiket.') {
  const kode = String(kodeMentah ?? '').trim().toUpperCase();
  if (!kode) throw new UserError('Masukkan kode tiket.');
  if (kode.length > 60) throw new UserError('Kode tiket tidak valid.');

  const [p] = await query(
    `SELECT p.pendaftaran_id, p.status_pendaftaran, u.nama_lengkap, h.status_kehadiran
     FROM pendaftaran p
     JOIN users u ON u.user_id = p.peserta_id
     LEFT JOIN kehadiran h ON h.pendaftaran_id = p.pendaftaran_id
     WHERE p.event_id = $1 AND UPPER(p.kode_tiket) = $2`,
    [eventId, kode]
  );
  if (!p) throw new UserError('Kode tiket tidak ditemukan pada event ini.');
  if (p.status_pendaftaran !== 'terdaftar') throw new UserError('Pendaftaran dengan tiket ini sudah dibatalkan.');

  if (p.status_kehadiran === 'hadir') return { nama: p.nama_lengkap, already: true };
  await upsertKehadiran(p.pendaftaran_id, verifierId, 'hadir', keterangan);
  return { nama: p.nama_lengkap, already: false };
}
