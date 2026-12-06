// Konfigurasi JWT yang aman dipakai di middleware (Edge) maupun server.
export const SESSION_COOKIE = 'sem_session';

export function getSecretKey() {
  const secret =
    process.env.AUTH_SECRET || 'ganti-secret-ini-di-env-minimal-32-karakter!';
  return new TextEncoder().encode(secret);
}
