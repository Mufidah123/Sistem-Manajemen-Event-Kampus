import { query } from '@/lib/db';
import { listEvents } from '@/lib/events';
import EventCard from '@/components/EventCard';
import Button from '@/components/ui/Button';
import Card, { StatCard, EmptyState } from '@/components/ui/Card';
import { Actions, Container, Grid, Heading } from '@/components/ui/Layout';

const FEATURES = [
  ['01', 'Pendaftaran Mudah', 'Daftar event dengan satu klik, dapatkan kode tiket, dan pantau status pendaftaran Anda.'],
  ['02', 'Kuota Terkontrol', 'Kuota dicek otomatis dan pendaftaran ganda dicegah oleh sistem.'],
  ['03', 'Presensi QR Code', 'Setiap tiket punya QR Code. Penyelenggara cukup memindainya untuk mencatat kehadiran.'],
  ['04', 'Rating & Laporan', 'Peserta yang hadir memberi rating dan ulasan; penyelenggara mendapat rekap siap ekspor CSV.'],
];

export default async function HomePage() {
  const [stats] = await query(`
    SELECT
      (SELECT COUNT(*) FROM events WHERE status_event <> 'draft')::int AS event,
      (SELECT COUNT(*) FROM pendaftaran WHERE status_pendaftaran = 'terdaftar')::int AS terdaftar,
      (SELECT COUNT(*) FROM kehadiran h JOIN pendaftaran p ON p.pendaftaran_id = h.pendaftaran_id
         WHERE h.status_kehadiran = 'hadir' AND p.status_pendaftaran = 'terdaftar')::int AS hadir`);
  const events = await listEvents({ publicOnly: true, status: 'dibuka', dari: new Date().toISOString().slice(0, 10), limit: 6 });

  return (
    <>
      <section className="bg-linear-to-br from-navy to-royal pb-20 pt-16 text-white">
        <Container>
          <h1 className="mb-2 max-w-[720px] animate-fade-up text-[2.6rem] font-bold leading-tight">
            Kelola dan ikuti event kampus dalam satu tempat.
          </h1>
          <p className="max-w-[620px] text-[1.1rem] text-hero-text">
            Dari seminar, workshop, hingga lomba, temukan kegiatan event yang sesuai, daftar dalam hitungan detik,
            dan pantau kehadiran secara terstruktur.
          </p>
          <Actions className="mt-6">
            <Button href="/events" variant="light">Jelajahi Event</Button>
            <Button href="/register" variant="glass">Buat Akun</Button>
          </Actions>
        </Container>
      </section>

      <Container className="-mt-10">
        <Grid cols={3}>
          <StatCard value={stats.event} label="Event tersedia" />
          <StatCard value={stats.terdaftar} label="Pendaftaran peserta" />
          <StatCard value={stats.hadir} label="Kehadiran tercatat" />
        </Grid>
      </Container>

      <Container>
        <section className="pt-10">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <Heading as="h2">Event yang sedang dibuka</Heading>
              <p className="m-0 text-muted">Segera daftar sebelum kuota penuh.</p>
            </div>
            <Button href="/events" variant="outline" size="sm">Lihat semua</Button>
          </div>
          {events.length ? (
            <Grid cols={3}>
              {events.map((e) => <EventCard key={e.event_id} event={e} />)}
            </Grid>
          ) : (
            <EmptyState>Belum ada event yang dibuka saat ini.</EmptyState>
          )}
        </section>

        <section className="pt-10">
          <Heading as="h2">Kenapa SIMAK-Event?</Heading>
          <Grid cols={4}>
            {FEATURES.map(([n, t, d]) => (
              <Card key={n}>
                <div className="mb-3 grid size-[42px] place-items-center rounded-xl bg-mist font-extrabold text-royal">{n}</div>
                <Heading as="h3">{t}</Heading>
                <p className="m-0 text-sm text-muted">{d}</p>
              </Card>
            ))}
          </Grid>
        </section>
      </Container>
    </>
  );
}
