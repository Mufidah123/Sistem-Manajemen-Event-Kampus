import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { updateProfile, changePassword } from '@/app/actions/profile';
import { MIN_PASSWORD } from '@/lib/password';
import Alert from '@/components/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Grid, Container, Heading, PageHeader } from '@/components/ui/Layout';
import { FormCard, TextField, Field, Input } from '@/components/ui/Form';

export const metadata = { title: 'Profil Saya' };

export default async function ProfilePage({ searchParams }) {
  const sp = (await searchParams) || {};
  const s = await requireUser();
  const [u] = await query(
    'SELECT nama_lengkap, email, nim_nip, no_telepon, instansi_prodi, role FROM users WHERE user_id = $1',
    [s.userId]
  );
  const isOrg = u.role === 'penyelenggara';

  return (
    <Container page>
      <PageHeader title={isOrg ? 'Profil Penyelenggara' : 'Profil Saya'} description="Kelola informasi akun Anda.">
        <Badge tone="blue">{u.role}</Badge>
      </PageHeader>
      <Alert error={sp.error} success={sp.success} />

      <Grid cols={2}>
        <FormCard action={updateProfile}>
          <Heading as="h3">Data profil</Heading>
          <Field label="Email">
            <Input value={u.email} disabled readOnly />
          </Field>
          <TextField
            label={isOrg ? 'Nama organisasi / penyelenggara' : 'Nama lengkap'}
            name="nama_lengkap"
            defaultValue={u.nama_lengkap}
            required
            maxLength={100}
          />
          <TextField label={isOrg ? 'Kode / NIP' : 'NIM / NIP'} name="nim_nip" defaultValue={u.nim_nip || ''} maxLength={30} />
          <TextField label="No. telepon" name="no_telepon" defaultValue={u.no_telepon || ''} maxLength={20} />
          <TextField label="Program studi / instansi" name="instansi_prodi" defaultValue={u.instansi_prodi || ''} maxLength={100} />
          <div><Button>Simpan Perubahan</Button></div>
        </FormCard>

        <FormCard action={changePassword} className="self-start">
          <Heading as="h3">Ubah kata sandi</Heading>
          <TextField label="Kata sandi lama" name="password_lama" type="password" required autoComplete="current-password" />
          <TextField label="Kata sandi baru" name="password_baru" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
          <TextField label="Ulangi kata sandi baru" name="konfirmasi" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
          <div><Button variant="outline">Ubah Kata Sandi</Button></div>
        </FormCard>
      </Grid>
    </Container>
  );
}
