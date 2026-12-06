import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getEvent, canManage } from '@/lib/events';
import { query } from '@/lib/db';
import { formatRentang, formatTanggalWaktu, persen } from '@/lib/format';
import { registerEvent, cancelRegistration } from '@/app/actions/pendaftaran';
import StatusBadge from '@/components/StatusBadge';
import StarRating from '@/components/StarRating';
import Alert from '@/components/Alert';
import ConfirmButton from '@/components/ConfirmButton';
import TicketCard from '@/components/TicketCard';
import InfoList from '@/components/InfoList';
import ReviewSection from '@/components/ReviewSection';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import Progress from '@/components/ui/Progress';
import { Actions, Container, Heading, TextLink } from '@/components/ui/Layout';

export default async function EventDetailPage({ params, searchParams }) {
  const { id } = await params;
  const sp = (await searchParams) || {};
  const [ev, session] = await Promise.all([getEvent(id), getSession()]);
  if (!ev) notFound();

  const manager = canManage(ev, session);
  if (ev.status_event === 'draft' && !manager) notFound();

  let reg = null;
  if (session?.role === 'peserta') {
    [reg] = await query(
      `SELECT p.*, h.status_kehadiran, h.waktu_checkin
       FROM pendaftaran p LEFT JOIN kehadiran h ON h.pendaftaran_id = p.pendaftaran_id
       WHERE p.event_id = $1 AND p.peserta_id = $2`,
      [ev.event_id, session.userId]
    );
  }

  const now = new Date();
  const penuh = ev.terdaftar >= ev.kuota;
  const berakhir = new Date(ev.tanggal_selesai) < now;
  const sudahDaftar = reg?.status_pendaftaran === 'terdaftar';
  const bisaDaftar = ev.status_event === 'dibuka' && !berakhir && !penuh;
  const bisaBatal = sudahDaftar && new Date(ev.tanggal_mulai) > now && ev.status_event !== 'selesai';
  const pct = Math.min(100, persen(ev.terdaftar, ev.kuota));

  return (
    <Container page>
      <p className="mb-3 text-sm"><TextLink as={Link} href="/events">← Kembali ke daftar event</TextLink></p>
      <Alert error={sp.error} success={sp.success} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_340px]">
        <Card className="animate-fade-up">
          <Actions className="mb-5">
            <Badge>{ev.nama_kategori}</Badge>
            <StatusBadge status={ev.status_event} />
          </Actions>
          <Heading as="h1">{ev.judul_event}</Heading>
          <p className="text-muted">Diselenggarakan oleh {ev.penyelenggara}</p>
          {ev.rating_count > 0 && (
            <a href="#ulasan" className="mb-3 inline-block hover:opacity-80">
              <StarRating value={ev.rating_avg} count={ev.rating_count} size="text-lg" />
            </a>
          )}
          <Heading as="h3" className="mt-5">Tentang event</Heading>
          <p className="whitespace-pre-line">{ev.deskripsi}</p>
          <div className="mt-5">
            <InfoList
              items={[
                ['Waktu', formatRentang(ev.tanggal_mulai, ev.tanggal_selesai)],
                ['Lokasi', ev.lokasi],
              ]}
            />
          </div>
        </Card>

        <Card as="aside" className="animate-fade-up">
          <Heading as="h3">Pendaftaran</Heading>
          <Progress value={pct} />
          <p className="text-sm text-muted">
            {ev.terdaftar} dari {ev.kuota} kursi terisi · sisa {Math.max(0, ev.kuota - ev.terdaftar)}
          </p>

          {!session && (
            <>
              <p className="text-sm">Masuk terlebih dahulu untuk mendaftar event ini.</p>
              <Button block href={`/login?next=${encodeURIComponent('/events/' + ev.event_id)}`}>
                Masuk untuk Mendaftar
              </Button>
            </>
          )}

          {session && session.role !== 'peserta' && (
            <p className="text-sm text-muted">Akun {session.role} tidak dapat mendaftar sebagai peserta.</p>
          )}

          {session?.role === 'peserta' && sudahDaftar && (
            <>
              <StatusBadge status="terdaftar" />
              <TicketCard code={reg.kode_tiket} />
              <p className="text-sm">
                Kehadiran: <StatusBadge status={reg.status_kehadiran || 'belum'} />
                {reg.waktu_checkin && <span className="text-muted"> · {formatTanggalWaktu(reg.waktu_checkin)}</span>}
              </p>
              {bisaBatal && (
                <form action={cancelRegistration}>
                  <input type="hidden" name="event_id" value={ev.event_id} />
                  <ConfirmButton block size="md" message="Batalkan pendaftaran event ini?">
                    Batalkan Pendaftaran
                  </ConfirmButton>
                </form>
              )}
            </>
          )}

          {session?.role === 'peserta' && !sudahDaftar && (
            <>
              {reg?.status_pendaftaran === 'dibatalkan' && (
                <p className="text-sm"><StatusBadge status="dibatalkan" /> Anda pernah membatalkan pendaftaran.</p>
              )}
              {bisaDaftar ? (
                <form action={registerEvent}>
                  <input type="hidden" name="event_id" value={ev.event_id} />
                  <Button block>Daftar Sekarang</Button>
                </form>
              ) : (
                <Alert flush className="text-sm" error={
                  penuh && ev.status_event === 'dibuka' && !berakhir
                    ? 'Kuota sudah penuh.'
                    : berakhir || ev.status_event === 'selesai'
                      ? 'Event ini sudah berakhir.'
                      : 'Pendaftaran belum/tidak dibuka.'
                } />
              )}
            </>
          )}

          {manager && (
            <Actions className="mt-5">
              <Button href={`/dashboard/events/${ev.event_id}/peserta`} variant="outline" size="sm">Peserta &amp; Kehadiran</Button>
              <Button href={`/dashboard/events/${ev.event_id}/edit`} variant="outline" size="sm">Edit</Button>
            </Actions>
          )}
        </Card>
      </div>

      {ev.status_event !== 'draft' && <ReviewSection ev={ev} session={session} reg={reg} />}
    </Container>
  );
}
