import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Progress from '@/components/ui/Progress';
import { Heading, InlineForm } from '@/components/ui/Layout';
import { Textarea } from '@/components/ui/Form';
import StarRating from '@/components/StarRating';
import StarRatingInput from '@/components/StarRatingInput';
import ConfirmButton from '@/components/ConfirmButton';
import { saveUlasan, deleteUlasan } from '@/app/actions/ulasan';
import { getRatingSummary, listUlasan, canReview, MAX_KOMENTAR } from '@/lib/ulasan';
import { formatRating, formatTanggal } from '@/lib/format';

// Ringkasan rating + daftar ulasan + form ulasan untuk peserta yang berhak.
export default async function ReviewSection({ ev, session, reg }) {
  const [summary, ulasan] = await Promise.all([getRatingSummary(ev.event_id), listUlasan(ev.event_id)]);
  const mine = session ? ulasan.find((u) => u.peserta_id === session.userId) : null;
  const eligible = session?.role === 'peserta' && canReview(reg, ev);

  let hint = null;
  if (session?.role === 'peserta' && !eligible) {
    hint = 'Ulasan dapat diberikan setelah event selesai dan kehadiran Anda tercatat.';
  }

  return (
    <Card id="ulasan" className="mt-5">
      <Heading as="h2">Rating &amp; Ulasan</Heading>

      {summary.count > 0 ? (
        <div className="mb-4 grid items-center gap-6 sm:grid-cols-[160px_1fr]">
          <div className="text-center">
            <div className="text-5xl font-extrabold leading-none text-navy">{formatRating(summary.avg)}</div>
            <StarRating value={summary.avg} showValue={false} size="text-xl" className="mt-1" />
            <div className="text-sm text-muted">{summary.count} ulasan</div>
          </div>
          <div className="grid gap-1">
            {[5, 4, 3, 2, 1].map((n) => (
              <div key={n} className="grid grid-cols-[1.5rem_1fr_2rem] items-center gap-2 text-sm">
                <span className="text-muted">{n}★</span>
                <Progress value={(summary.dist[n] / summary.count) * 100} className="mb-0" />
                <span className="text-right text-muted">{summary.dist[n]}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-muted">Belum ada ulasan untuk event ini.</p>
      )}

      {hint && <p className="rounded-[10px] bg-mist px-4 py-3 text-sm text-muted">{hint}</p>}

      {eligible && (
        <div className="mb-5 rounded-xl border border-line bg-mist/50 p-4">
          <Heading as="h3">{mine ? 'Ulasan Anda' : 'Beri ulasan'}</Heading>
          <form action={saveUlasan} className="grid gap-3">
            <input type="hidden" name="event_id" value={ev.event_id} />
            <StarRatingInput defaultValue={mine?.rating || 0} />
            <Textarea
              name="komentar"
              placeholder="Ceritakan pengalaman Anda mengikuti event ini (opsional)"
              maxLength={MAX_KOMENTAR}
              defaultValue={mine?.komentar || ''}
              className="min-h-[90px]"
            />
            <div className="flex flex-wrap gap-1.5">
              <Button>{mine ? 'Perbarui Ulasan' : 'Kirim Ulasan'}</Button>
            </div>
          </form>
          {mine && (
            <InlineForm action={deleteUlasan} className="mt-2">
              <input type="hidden" name="event_id" value={ev.event_id} />
              <ConfirmButton message="Hapus ulasan Anda?">Hapus Ulasan</ConfirmButton>
            </InlineForm>
          )}
        </div>
      )}

      {ulasan.length > 0 && (
        <ul className="grid gap-4">
          {ulasan.map((u) => (
            <li key={u.ulasan_id} className="animate-fade-up border-t border-line pt-4 first:border-t-0 first:pt-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="grid size-8 place-items-center rounded-full bg-navy text-sm font-bold text-white">
                  {u.nama_lengkap.charAt(0).toUpperCase()}
                </span>
                <strong className="text-navy">{u.nama_lengkap}</strong>
                <StarRating value={u.rating} showValue={false} />
                <span className="text-sm text-muted">{formatTanggal(u.updated_at)}</span>
              </div>
              {u.komentar && <p className="mb-0 mt-2 whitespace-pre-line">{u.komentar}</p>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
