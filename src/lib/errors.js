import { redirect } from 'next/navigation';

export class UserError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UserError';
  }
}

function withParam(path, key, value) {
  const sep = path.includes('?') ? '&' : '?';
  return `${path}${sep}${key}=${encodeURIComponent(value)}`;
}

export function redirectWithError(path, e) {
  let msg = 'Terjadi kesalahan pada server. Silakan coba lagi.';
  if (e instanceof UserError) msg = e.message;
  else console.error(e);
  redirect(withParam(path, 'error', msg));
}

export function redirectWithSuccess(path, msg) {
  redirect(withParam(path, 'success', msg));
}
