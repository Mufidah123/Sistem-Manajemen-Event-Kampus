import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { login } from '@/app/actions/auth';
import { safeNext } from '@/lib/format';
import Alert from '@/components/Alert';
import Button from '@/components/ui/Button';
import { AuthCard } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Form';
import { TextLink } from '@/components/ui/Layout';

export const metadata = { title: 'Masuk' };

export default async function LoginPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const session = await getSession();
  if (session) redirect('/');
  const next = safeNext(sp.next) || '';

  return (
    <AuthCard title="Masuk" subtitle="Masuk ke akun SIMAK-Event Anda.">
      <Alert error={sp.error} success={sp.success} />
      <form action={login} className="grid gap-4">
        <input type="hidden" name="next" value={next} />
        <TextField label="Email" name="email" type="email" required autoComplete="email" />
        <TextField label="Kata sandi" name="password" type="password" required autoComplete="current-password" />
        <Button block>Masuk</Button>
      </form>
      <p className="mb-0 mt-5 text-center text-sm text-muted">
        Belum punya akun? <TextLink as={Link} href="/register">Daftar sebagai peserta</TextLink>
      </p>
    </AuthCard>
  );
}
