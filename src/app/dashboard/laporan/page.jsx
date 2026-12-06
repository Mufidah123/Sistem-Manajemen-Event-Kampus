import { requireUser } from '@/lib/auth';
import { listEvents } from '@/lib/events';
import { formatRating, formatTanggal, persen } from '@/lib/format';
import StatusBadge from '@/components/StatusBadge';
import PrintButton from '@/components/PrintButton';
import Button from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Card';
import { Actions, PageHeader } from '@/components/ui/Layout';
import { Table, TableWrap, Td, Th, Sub } from '@/components/ui/Table';

export const metadata = { title: 'Laporan' };

export default async function LaporanPage() {
  const s = await requireUser(['admin', 'penyelenggara']);
  const events = await listEvents({
    penyelenggaraId: s.role === 'admin' ? undefined : s.userId,
    sort: 'terbaru',
  });

  const tot = events.reduce(
    (a, e) => ({ daftar: a.daftar + e.terdaftar, batal: a.batal + e.dibatalkan, hadir: a.hadir + e.hadir, kuota: a.kuota + e.kuota }),
    { daftar: 0, batal: 0, hadir: 0, kuota: 0 }
  );

  return (
    <>
      <PageHeader title="Laporan Kegiatan" description="Rekap pendaftar, kehadiran, dan rating setiap event.">
        <PrintButton />
      </PageHeader>

      {events.length ? (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Event</Th>
                <Th>Tanggal</Th>
                <Th>Status</Th>
                <Th>Kuota</Th>
                <Th>Terdaftar</Th>
                <Th>Batal</Th>
                <Th>Hadir</Th>
                <Th>Tidak hadir / belum</Th>
                <Th>% Hadir</Th>
                <Th>Rating</Th>
                <Th className="print:hidden">Detail</Th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.event_id}>
                  <Td><strong>{e.judul_event}</strong>{s.role === 'admin' && <Sub>{e.penyelenggara}</Sub>}</Td>
                  <Td className="text-sm">{formatTanggal(e.tanggal_mulai)}</Td>
                  <Td><StatusBadge status={e.status_event} /></Td>
                  <Td>{e.kuota}</Td>
                  <Td>{e.terdaftar}</Td>
                  <Td>{e.dibatalkan}</Td>
                  <Td>{e.hadir}</Td>
                  <Td>{e.terdaftar - e.hadir}</Td>
                  <Td>{persen(e.hadir, e.terdaftar)}%</Td>
                  <Td>{e.rating_count > 0 ? `★ ${formatRating(e.rating_avg)} (${e.rating_count})` : '-'}</Td>
                  <Td className="print:hidden">
                    <Actions>
                      <Button href={`/dashboard/events/${e.event_id}/peserta`} variant="outline" size="sm">Peserta</Button>
                      <Button href={`/api/laporan/${e.event_id}`} external variant="outline" size="sm">CSV</Button>
                    </Actions>
                  </Td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <Th colSpan={3}>Total</Th>
                <Th>{tot.kuota}</Th>
                <Th>{tot.daftar}</Th>
                <Th>{tot.batal}</Th>
                <Th>{tot.hadir}</Th>
                <Th>{tot.daftar - tot.hadir}</Th>
                <Th>{persen(tot.hadir, tot.daftar)}%</Th>
                <Th />
                <Th className="print:hidden" />
              </tr>
            </tfoot>
          </Table>
        </TableWrap>
      ) : (
        <EmptyState>Belum ada event untuk dilaporkan.</EmptyState>
      )}
    </>
  );
}
