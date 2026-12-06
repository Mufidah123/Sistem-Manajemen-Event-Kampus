import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { ROLES } from '@/lib/format';
import { updateUserRole } from '@/app/actions/users';
import Alert from '@/components/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { FilterBar, Input, Select } from '@/components/ui/Form';
import { InlineForm, PageHeader } from '@/components/ui/Layout';
import { Table, TableWrap, Td, Th, Sub } from '@/components/ui/Table';

export const metadata = { title: 'Kelola Pengguna' };

export default async function UsersPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const s = await requireUser(['admin']);
  const q = sp.q || '';
  const role = ROLES.includes(sp.role) ? sp.role : '';

  const params = [];
  const where = [];
  if (q) {
    params.push(`%${q}%`);
    where.push(`(nama_lengkap ILIKE $${params.length} OR email ILIKE $${params.length} OR nim_nip ILIKE $${params.length})`);
  }
  if (role) {
    params.push(role);
    where.push(`role = $${params.length}`);
  }
  const users = await query(
    `SELECT user_id, nama_lengkap, email, nim_nip, instansi_prodi, role
     FROM users ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY role, nama_lengkap`,
    params
  );

  return (
    <>
      <PageHeader title="Kelola Pengguna" description="Ubah role akun, misalnya menjadikan peserta sebagai penyelenggara." />
      <Alert error={sp.error} success={sp.success} />

      <FilterBar>
        <Input name="q" placeholder="Cari nama / email / NIM…" defaultValue={q} className="max-w-[280px]" />
        <Select name="role" defaultValue={role} className="max-w-[180px]">
          <option value="">Semua role</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </Select>
        <Button variant="outline">Filter</Button>
      </FilterBar>

      <TableWrap>
        <Table>
          <thead>
            <tr><Th>Pengguna</Th><Th>NIM / NIP</Th><Th>Prodi / instansi</Th><Th>Role</Th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.user_id}>
                <Td><strong>{u.nama_lengkap}</strong><Sub>{u.email}</Sub></Td>
                <Td>{u.nim_nip || '-'}</Td>
                <Td>{u.instansi_prodi || '-'}</Td>
                <Td>
                  {u.user_id === s.userId ? (
                    <><Badge tone="blue">{u.role}</Badge> <span className="text-sm text-muted">(akun Anda)</span></>
                  ) : (
                    <InlineForm action={updateUserRole}>
                      <input type="hidden" name="user_id" value={u.user_id} />
                      <Select compact name="role" defaultValue={u.role} className="w-[150px]">
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </Select>
                      <Button variant="outline" size="sm">Simpan</Button>
                    </InlineForm>
                  )}
                </Td>
              </tr>
            ))}
            {!users.length && (
              <tr><Td colSpan={4} className="py-10 text-center text-muted">Pengguna tidak ditemukan.</Td></tr>
            )}
          </tbody>
        </Table>
      </TableWrap>
    </>
  );
}
