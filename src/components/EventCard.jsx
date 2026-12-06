import Link from 'next/link';
import StatusBadge from './StatusBadge';
import StarRating from './StarRating';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Progress from '@/components/ui/Progress';
import { formatRentang, persen } from '@/lib/format';

export default function EventCard({ event }) {
  const pct = Math.min(100, persen(event.terdaftar, event.kuota));
  const sisa = Math.max(0, event.kuota - event.terdaftar);
  return (
    <Card as="article" className="flex animate-fade-up flex-col gap-1.5 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="flex items-center justify-between gap-2">
        <Badge>{event.nama_kategori}</Badge>
        <StatusBadge status={event.status_event} />
      </div>
      <h3 className="mt-1 text-[1.1rem] font-bold leading-tight text-navy">
        <Link href={`/events/${event.event_id}`}>{event.judul_event}</Link>
      </h3>
      <p className="m-0 text-sm text-muted">oleh {event.penyelenggara}</p>
      {event.rating_count > 0 && <StarRating value={event.rating_avg} count={event.rating_count} />}
      <ul className="my-1 grid gap-0.5 text-[0.9rem]">
        <li>📅 {formatRentang(event.tanggal_mulai, event.tanggal_selesai)}</li>
        <li>📍 {event.lokasi}</li>
      </ul>
      <div className="mb-3 mt-1.5">
        <Progress value={pct} />
        <small className="text-muted">
          {event.terdaftar}/{event.kuota} peserta · {sisa > 0 ? `sisa ${sisa} kursi` : 'kuota penuh'}
        </small>
      </div>
      <div>
        <Button href={`/events/${event.event_id}`} variant="outline" size="sm">
          Lihat Detail
        </Button>
      </div>
    </Card>
  );
}
