import bcrypt from 'bcryptjs';
import { UserError } from './errors';

// Satu-satunya tempat yang menyentuh bcryptjs. Semua hash/verifikasi kata sandi lewat sini.
export const BCRYPT_ROUNDS = 10;
export const MIN_PASSWORD = 6;
export const MAX_PASSWORD = 72; // batas bcrypt: karakter di atas 72 byte diabaikan

// Hash palsu untuk menyamakan waktu respons saat email tidak ditemukan (anti user-enumeration)
const DUMMY_HASH = bcrypt.hashSync('bukan-kata-sandi-sungguhan', BCRYPT_ROUNDS);

export function validatePassword(pw, label = 'Kata sandi') {
  if (pw.length < MIN_PASSWORD) throw new UserError(`${label} minimal ${MIN_PASSWORD} karakter.`);
  if (Buffer.byteLength(pw, 'utf8') > MAX_PASSWORD)
    throw new UserError(`${label} terlalu panjang (maks. ${MAX_PASSWORD} karakter).`);
}

export function hashPassword(pw) {
  return bcrypt.hash(pw, BCRYPT_ROUNDS);
}

export async function verifyPassword(pw, hash) {
  try {
    const ok = await bcrypt.compare(pw, hash || DUMMY_HASH);
    return Boolean(hash) && ok;
  } catch {
    return false;
  }
}
