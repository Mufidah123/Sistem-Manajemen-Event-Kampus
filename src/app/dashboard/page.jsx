import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { listEvents } from '@/lib/events';
import { formatRating, formatRentang, formatTanggalWaktu, persen } from '@/lib/format';
import Button from '@/components/ui/Button';
import Card, { StatCard } from '@/components/ui/Card';
import Progress from '@/components/ui/Progress';
import { ChipList } from '@/components/ui/Badge';
import { Grid, Heading, PageHeader, TextLink } from '@/components/ui/Layout';
import { Table, Td, Tr, Sub } from '@/components/ui/Table';

export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const s = await requireUser(['admin', 'penyelenggara']);
  const scoped = s.role !== 'admin';
  const events = await listEvents({ penyelenggaraId: scoped ? s.userId : undefined, sort: 'terbaru' });

  const now = new Date();
  const totalTerdaftar = events.reduce((a, e) => a + e.terdaftar, 0);
  const totalHadir = events.reduce((a, e) => a + e.hadir, 0);
  const berlangsung = events.filter(
    (e) => e.status_event !== 'draft' && new Date(e.tanggal_mulai) <= now && new Date(e.tanggal_selesai) >= now
  );

  const perStatus = {};
  const perKategori = {};
  for (const e of events) {
    perStatus[e.status_event] = (perStatus[e.status_event] || 0) + 1;
    perKategori[e.nama_kategori] = (perKategori[e.nama_kategori] || 0) + 1;
  }

  const recent = await query(
    `SELECT p.tanggal_daftar, u.nama_lengkap, e.judul_event, e.event_id
     FROM pendaftaran p
     JOIN users u ON u.user_id = p.peserta_id
     JOIN events e ON e.event_id = p.event_id
     WHERE p.status_pendaftaran = 'terdaftar' ${scoped ? 'AND e.penyelenggara_id = $1' : ''}
     ORDER BY p.tanggal_daftar DESC LIMIT 6`,
    scoped ? [s.userId] : []
  );

  const stats = [
    ['Jumlah event', events.length],
    ['Peserta terdaftar', totalTerdaftar],
    ['Peserta hadir', totalHadir],
    ['Sedang berlangsung', berlangsung.length],
  ];
  const chartEvents = events.filter((e) => e.status_event !== 'draft').slice(0, 8);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={scoped ? 'Ringkasan event yang Anda selenggarakan.' : 'Ringkasan seluruh event kampus.'}
      >
        <Button href="/dashboard/events/new">+ Event Baru</Button>
      </PageHeader>

      <Grid cols={4} className="mb-5">
        {stats.map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </Grid>

      <Grid cols={2} className="mb-5">
        <Card>
          <Heading as="h3">Statistik pendaftaran per event</Heading>
          {chartEvents.length ? (
            chartEvents.map((e) => (
              <div key={e.event_id} className="grid grid-cols-[1fr_120px] items-center gap-3 border-t border-line py-2.5 first:border-t-0">
                <div>
                  <div className="text-sm font-semibold">{e.judul_event}</div>
                  <Progress value={persen(e.terdaftar, e.kuota)} full={e.terdaftar >= e.kuota} />
                </div>
                <div className="text-sm text-muted">
                  {e.terdaftar}/{e.kuota} · hadir {e.hadir}
                  {e.rating_count > 0 && <div className="text-star">★ {formatRating(e.rating_avg)} ({e.rating_count})</div>}
                </div>
              </div>
            ))
          ) : (
            <p className="text-muted">Belum ada data.</p>
          )}
        </Card>

        <div className="grid content-start gap-[1.1rem]">
          <Card>
            <Heading as="h3">Event berlangsung saat ini</Heading>
            {berlangsung.length ? (
              berlangsung.map((e) => (
                <p key={e.event_id} className="mb-2">
                  <TextLink as={Link} href={`/dashboard/events/${e.event_id}/peserta`}><strong>{e.judul_event}</strong></TextLink>
                  <br />
                  <span className="text-sm text-muted">{formatRentang(e.tanggal_mulai, e.tanggal_selesai)}</span>
                </p>
              ))
            ) : (
              <p className="text-muted">Tidak ada event yang sedang berlangsung.</p>
            )}
          </Card>
          <Card>
            <Heading as="h3">Berdasarkan status</Heading>
            <ChipList data={perStatus} />
            <Heading as="h3" className="mt-5">Berdasarkan kategori</Heading>
            <ChipList data={perKategori} />
          </Card>
        </div>
      </Grid>

      <Card>
        <Heading as="h3">Pendaftaran terbaru</Heading>
        {recent.length ? (
          <Table>
            <tbody>
              {recent.map((r, i) => (
                <Tr key={i}>
                  <Td><strong>{r.nama_lengkap}</strong></Td>
                  <Td><TextLink as={Link} href={`/dashboard/events/${r.event_id}/peserta`}>{r.judul_event}</TextLink></Td>
                  <Td><Sub>{formatTanggalWaktu(r.tanggal_daftar)}</Sub></Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p className="text-muted">Belum ada pendaftaran.</p>
        )}
      </Card>
    </>
  );
}
