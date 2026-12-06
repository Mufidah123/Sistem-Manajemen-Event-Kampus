export const STATUS_EVENT = ['draft', 'dibuka', 'ditutup', 'selesai'];
export const ROLES = ['admin', 'penyelenggara', 'peserta'];

export function formatTanggal(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatWaktu(d) {
  if (!d) return '-';
  return new Date(d).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTanggalWaktu(d) {
  if (!d) return '-';
  return `${formatTanggal(d)}, ${formatWaktu(d)}`;
}

export function formatRentang(mulai, selesai) {
  const a = new Date(mulai);
  const b = new Date(selesai);
  if (a.toDateString() === b.toDateString()) {
    return `${formatTanggal(a)}, ${formatWaktu(a)} – ${formatWaktu(b)}`;
  }
  return `${formatTanggal(a)} ${formatWaktu(a)} – ${formatTanggal(b)} ${formatWaktu(b)}`;
}

// Nilai untuk <input type="datetime-local">
export function toInputValue(d) {
  if (!d) return '';
  const x = new Date(d);
  const p = (n) => String(n).padStart(2, '0');
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}`;
}

export function safeNext(n) {
  return typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') ? n : null;
}

export function csvEscape(v) {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function persen(a, b) {
  if (!b) return 0;
  return Math.round((a / b) * 100);
}

export function formatRating(n) {
  return Number(n || 0).toFixed(1);
}
