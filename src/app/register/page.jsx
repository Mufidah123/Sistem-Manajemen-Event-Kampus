import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { register } from '@/app/actions/auth';
import { MIN_PASSWORD } from '@/lib/password';
import Alert from '@/components/Alert';
import Button from '@/components/ui/Button';
import { AuthCard } from '@/components/ui/Card';
import { FormGrid, TextField } from '@/components/ui/Form';
import { TextLink } from '@/components/ui/Layout';

export const metadata = { title: 'Daftar Akun' };

export default async function RegisterPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const session = await getSession();
  if (session) redirect('/');

  return (
    <AuthCard wide title="Buat Akun Peserta" subtitle="Daftar untuk mengikuti event kampus.">
      <Alert error={sp.error} />
      <form action={register} className="grid gap-4">
        <FormGrid>
          <TextField full label="Nama lengkap *" name="nama_lengkap" required maxLength={100} />
          <TextField full label="Email *" name="email" type="email" required maxLength={100} autoComplete="email" />
          <TextField label="NIM / NIP" name="nim_nip" maxLength={30} />
          <TextField label="No. telepon" name="no_telepon" maxLength={20} />
          <TextField full label="Program studi / instansi" name="instansi_prodi" maxLength={100} />
          <TextField
            label="Kata sandi *"
            name="password"
            type="password"
            required
            minLength={MIN_PASSWORD}
            autoComplete="new-password"
            hint={`Minimal ${MIN_PASSWORD} karakter.`}
          />
          <TextField label="Ulangi kata sandi *" name="konfirmasi" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
        </FormGrid>
        <Button block>Daftar</Button>
      </form>
      <p className="mb-0 mt-5 text-center text-sm text-muted">
        Sudah punya akun? <TextLink as={Link} href="/login">Masuk</TextLink>
      </p>
    </AuthCard>
  );
}
