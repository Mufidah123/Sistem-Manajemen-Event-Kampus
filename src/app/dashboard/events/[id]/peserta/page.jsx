import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getEvent, canManage, listPeserta } from '@/lib/events';
import { formatRentang, formatTanggalWaktu, persen } from '@/lib/format';
import { markAttendance, checkinByTicket } from '@/app/actions/kehadiran';
import StatusBadge from '@/components/StatusBadge';
import StarRating from '@/components/StarRating';
import Alert from '@/components/Alert';
import PrintButton from '@/components/PrintButton';
import QrScanner from '@/components/QrScanner';
import Button from '@/components/ui/Button';
import Card, { StatCard, EmptyState } from '@/components/ui/Card';
import { Field, FormCard, Input } from '@/components/ui/Form';
import { Actions, Grid, Heading, PageHeader, TextLink } from '@/components/ui/Layout';
import { Table, TableWrap, Td, Th, Tr, Sub } from '@/components/ui/Table';

export const metadata = { title: 'Peserta & Kehadiran' };

export default async function PesertaPage({ params, searchParams }) {
  const { id } = await params;
  const sp = (await searchParams) || {};
  const s = await requireUser(['admin', 'penyelenggara']);
  const ev = await getEvent(id);
  if (!ev || !canManage(ev, s)) redirect('/dashboard/events');

  const peserta = await listPeserta(ev.event_id);
  const aktif = peserta.filter((p) => p.status_pendaftaran === 'terdaftar');
  const hadir = aktif.filter((p) => p.status_kehadiran === 'hadir').length;
  const tidak = aktif.filter((p) => p.status_kehadiran === 'tidak_hadir').length;
  const belum = aktif.length - hadir - tidak;

  return (
    <>
      <PageHeader
        title={ev.judul_event}
        description={`${formatRentang(ev.tanggal_mulai, ev.tanggal_selesai)} · ${ev.lokasi}`}
        back={
          <p className="mb-1 text-sm print:hidden">
            <TextLink as={Link} href="/dashboard/events">← Kelola event</TextLink>
          </p>
        }
      >
        <Actions className="print:hidden">
          <PrintButton />
          <Button href={`/api/laporan/${ev.event_id}`} external variant="outline" size="sm">Unduh CSV</Button>
        </Actions>
      </PageHeader>
      <div className="print:hidden"><Alert error={sp.error} success={sp.success} /></div>

      <Grid cols={4} className="mb-5">
        <StatCard label="Terdaftar" value={<>{aktif.length}<span className="text-sm font-normal text-muted"> / {ev.kuota}</span></>} />
        <StatCard label={`Hadir (${persen(hadir, aktif.length)}%)`} value={hadir} />
        <StatCard label="Tidak hadir" value={tidak} />
        <StatCard label="Belum dicatat" value={belum} />
      </Grid>

      <Grid cols={2} className="mb-5 print:hidden">
        <QrScanner eventId={ev.event_id} />
        <FormCard action={checkinByTicket} className="content-start">
          <Heading as="h3">Check-in manual</Heading>
          <p className="m-0 text-sm text-muted">Cadangan jika kamera tidak tersedia: ketik kode tiket peserta.</p>
          <input type="hidden" name="event_id" value={ev.event_id} />
          <Field label="Kode tiket" htmlFor="kode_tiket">
            <Input id="kode_tiket" name="kode_tiket" placeholder="mis. TKT-E2-AB12CD34" autoComplete="off" />
          </Field>
          <div><Button>Check-in</Button></div>
        </FormCard>
      </Grid>

      {peserta.length ? (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Peserta</Th>
                <Th>Tiket</Th>
                <Th>Status daftar</Th>
                <Th>Kehadiran</Th>
                <Th>Rating</Th>
                <Th className="print:hidden">Catat kehadiran</Th>
              </tr>
            </thead>
            <tbody>
              {peserta.map((p) => {
                const aktifRow = p.status_pendaftaran === 'terdaftar';
                return (
                  <Tr key={p.pendaftaran_id} muted={!aktifRow}>
                    <Td>
                      <strong>{p.nama_lengkap}</strong>
                      <Sub>{[p.nim_nip, p.instansi_prodi].filter(Boolean).join(' · ') || p.email}</Sub>
                    </Td>
                    <Td><code>{p.kode_tiket}</code></Td>
                    <Td><StatusBadge status={p.status_pendaftaran} /></Td>
                    <Td>
                      {aktifRow ? (
                        <>
                          <StatusBadge status={p.status_kehadiran || 'belum'} />
                          {p.waktu_checkin && <Sub>{formatTanggalWaktu(p.waktu_checkin)}</Sub>}
                          {p.verifikator && <Sub>oleh {p.verifikator}</Sub>}
                          {p.keterangan && <Sub>{p.keterangan}</Sub>}
                        </>
                      ) : (
                        '-'
                      )}
                    </Td>
                    <Td>{p.rating ? <StarRating value={p.rating} showValue={false} /> : '-'}</Td>
                    <Td className="print:hidden">
                      {aktifRow && (
                        <form action={markAttendance} className="flex flex-wrap items-center gap-1.5">
                          <input type="hidden" name="event_id" value={ev.event_id} />
                          <input type="hidden" name="pendaftaran_id" value={p.pendaftaran_id} />
                          <Input compact name="keterangan" placeholder="Keterangan (opsional)" maxLength={255} className="w-[170px]" />
                          <Button name="status" value="hadir" size="sm">Hadir</Button>
                          <Button name="status" value="tidak_hadir" variant="danger" size="sm">Tidak hadir</Button>
                        </form>
                      )}
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        </TableWrap>
      ) : (
        <EmptyState>Belum ada peserta yang mendaftar.</EmptyState>
      )}
    </>
  );
}
