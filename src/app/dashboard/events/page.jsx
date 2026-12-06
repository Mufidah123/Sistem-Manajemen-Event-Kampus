import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { listEvents } from '@/lib/events';
import { formatRentang, STATUS_EVENT } from '@/lib/format';
import { setEventStatus, deleteEvent } from '@/app/actions/events';
import Alert from '@/components/Alert';
import ConfirmButton from '@/components/ConfirmButton';
import StarRating from '@/components/StarRating';
import Button from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Card';
import { FilterBar, Input, Select } from '@/components/ui/Form';
import { Actions, InlineForm, PageHeader, TextLink } from '@/components/ui/Layout';
import { Table, TableWrap, Td, Th, Sub } from '@/components/ui/Table';

export const metadata = { title: 'Kelola Event' };

export default async function ManageEventsPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const s = await requireUser(['admin', 'penyelenggara']);
  const events = await listEvents({
    q: sp.q || '',
    status: sp.status || '',
    sort: sp.sort || 'terbaru',
    penyelenggaraId: s.role === 'admin' ? undefined : s.userId,
  });

  return (
    <>
      <PageHeader title="Kelola Event" description="Tambah, ubah, dan atur status serta kuota event.">
        <Button href="/dashboard/events/new">+ Event Baru</Button>
      </PageHeader>
      <Alert error={sp.error} success={sp.success} />

      <FilterBar>
        <Input name="q" placeholder="Cari judul event…" defaultValue={sp.q || ''} className="max-w-[280px]" />
        <Select name="status" defaultValue={sp.status || ''} className="max-w-[180px]">
          <option value="">Semua status</option>
          {STATUS_EVENT.map((x) => <option key={x} value={x}>{x}</option>)}
        </Select>
        <Select name="sort" defaultValue={sp.sort || 'terbaru'} className="max-w-[200px]">
          <option value="terbaru">Tanggal terjauh dulu</option>
          <option value="terdekat">Tanggal terdekat dulu</option>
          <option value="judul">Nama (A–Z)</option>
        </Select>
        <Button variant="outline">Filter</Button>
      </FilterBar>

      {events.length ? (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Event</Th>
                <Th>Waktu</Th>
                <Th>Peserta</Th>
                <Th>Status</Th>
                <Th>Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.event_id}>
                  <Td>
                    <TextLink as={Link} href={`/events/${e.event_id}`}><strong>{e.judul_event}</strong></TextLink>
                    <Sub>
                      {e.nama_kategori}
                      {s.role === 'admin' && <> · {e.penyelenggara}</>}
                    </Sub>
                    {e.rating_count > 0 && <StarRating value={e.rating_avg} count={e.rating_count} size="text-sm" />}
                  </Td>
                  <Td className="text-sm">{formatRentang(e.tanggal_mulai, e.tanggal_selesai)}</Td>
                  <Td>{e.terdaftar}/{e.kuota}</Td>
                  <Td>
                    <InlineForm action={setEventStatus}>
                      <input type="hidden" name="event_id" value={e.event_id} />
                      <Select compact name="status" defaultValue={e.status_event}>
                        {STATUS_EVENT.map((x) => <option key={x} value={x}>{x}</option>)}
                      </Select>
                      <Button variant="outline" size="sm">Ubah</Button>
                    </InlineForm>
                  </Td>
                  <Td>
                    <Actions>
                      <Button href={`/dashboard/events/${e.event_id}/peserta`} variant="outline" size="sm">Peserta</Button>
                      <Button href={`/dashboard/events/${e.event_id}/edit`} variant="outline" size="sm">Edit</Button>
                      <InlineForm action={deleteEvent}>
                        <input type="hidden" name="event_id" value={e.event_id} />
                        <ConfirmButton message={`Hapus event "${e.judul_event}" beserta seluruh data pendaftaran, kehadiran, dan ulasannya?`}>
                          Hapus
                        </ConfirmButton>
                      </InlineForm>
                    </Actions>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      ) : (
        <EmptyState>Belum ada event. Mulai dengan menambahkan event baru.</EmptyState>
      )}
    </>
  );
}
