import { query } from './db';
import { UserError } from './errors';
import { STATUS_EVENT } from './format';

const BASE = `
  SELECT e.*, k.nama_kategori, u.nama_lengkap AS penyelenggara,
    (SELECT COUNT(*) FROM pendaftaran p
       WHERE p.event_id = e.event_id AND p.status_pendaftaran = 'terdaftar')::int AS terdaftar,
    (SELECT COUNT(*) FROM pendaftaran p
       JOIN kehadiran h ON h.pendaftaran_id = p.pendaftaran_id
       WHERE p.event_id = e.event_id AND p.status_pendaftaran = 'terdaftar'
         AND h.status_kehadiran = 'hadir')::int AS hadir,
    (SELECT ROUND(AVG(ul.rating), 1)::float FROM ulasan ul
       JOIN pendaftaran p ON p.pendaftaran_id = ul.pendaftaran_id
       WHERE p.event_id = e.event_id) AS rating_avg,
    (SELECT COUNT(*) FROM ulasan ul
       JOIN pendaftaran p ON p.pendaftaran_id = ul.pendaftaran_id
       WHERE p.event_id = e.event_id)::int AS rating_count,
    (SELECT COUNT(*) FROM pendaftaran p
       WHERE p.event_id = e.event_id AND p.status_pendaftaran = 'dibatalkan')::int AS dibatalkan
  FROM events e
  JOIN kategori_event k ON k.kategori_id = e.kategori_id
  JOIN users u ON u.user_id = e.penyelenggara_id`;

export async function listEvents({
  q,
  kategori,
  status,
  dari,
  sampai,
  sort = 'terdekat',
  penyelenggaraId,
  publicOnly = false,
  limit,
} = {}) {
  const where = [];
  const params = [];
  const add = (sql, v) => {
    params.push(v);
    where.push(sql.replace('?', `$${params.length}`));
  };

  if (publicOnly) where.push("e.status_event <> 'draft'");
  if (q) add('e.judul_event ILIKE ?', `%${q}%`);
  if (kategori && Number.isInteger(Number(kategori))) add('e.kategori_id = ?', Number(kategori));
  if (status && STATUS_EVENT.includes(status)) add('e.status_event = ?', status);
  if (dari && /^\d{4}-\d{2}-\d{2}$/.test(dari)) add('e.tanggal_selesai >= ?::date', dari);
  if (sampai && /^\d{4}-\d{2}-\d{2}$/.test(sampai)) add('e.tanggal_mulai < (?::date + 1)', sampai);
  if (penyelenggaraId) add('e.penyelenggara_id = ?', penyelenggaraId);

  const order =
    sort === 'terbaru'
      ? 'e.tanggal_mulai DESC'
      : sort === 'judul'
        ? 'e.judul_event ASC'
        : 'e.tanggal_mulai ASC';

  let sql = `${BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order}`;
  if (limit) sql += ` LIMIT ${Number(limit)}`;
  return query(sql, params);
}

export async function getEvent(id) {
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1) return null;
  const rows = await query(`${BASE} WHERE e.event_id = $1`, [n]);
  return rows[0] || null;
}

export async function listKategori() {
  return query('SELECT kategori_id, nama_kategori FROM kategori_event ORDER BY nama_kategori');
}

export function canManage(event, session) {
  if (!event || !session) return false;
  if (session.role === 'admin') return true;
  return session.role === 'penyelenggara' && event.penyelenggara_id === session.userId;
}

// Untuk server action: melempar UserError bila tidak berhak
export async function assertCanManage(id, session) {
  const ev = await getEvent(id);
  if (!ev) throw new UserError('Event tidak ditemukan.');
  if (!canManage(ev, session)) throw new UserError('Anda tidak berhak mengelola event ini.');
  return ev;
}

export async function listPeserta(eventId) {
  return query(
    `SELECT p.pendaftaran_id, p.kode_tiket, p.tanggal_daftar, p.status_pendaftaran,
            u.nama_lengkap, u.email, u.nim_nip, u.instansi_prodi, u.no_telepon,
            h.status_kehadiran, h.waktu_checkin, h.keterangan,
            v.nama_lengkap AS verifikator,
            ul.rating, ul.komentar
     FROM pendaftaran p
     JOIN users u ON u.user_id = p.peserta_id
     LEFT JOIN kehadiran h ON h.pendaftaran_id = p.pendaftaran_id
     LEFT JOIN users v ON v.user_id = h.diverifikasi_oleh
     LEFT JOIN ulasan ul ON ul.pendaftaran_id = p.pendaftaran_id
     WHERE p.event_id = $1
     ORDER BY (p.status_pendaftaran = 'terdaftar') DESC, u.nama_lengkap`,
    [eventId]
  );
}
