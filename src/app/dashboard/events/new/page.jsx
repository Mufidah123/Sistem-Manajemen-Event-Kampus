import { requireUser } from '@/lib/auth';
import { createEvent } from '@/app/actions/events';
import EventForm from '@/components/EventForm';
import Alert from '@/components/Alert';
import { PageHeader } from '@/components/ui/Layout';

export const metadata = { title: 'Event Baru' };

export default async function NewEventPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const s = await requireUser(['admin', 'penyelenggara']);
  return (
    <>
      <PageHeader title="Tambah Event Baru" description="Isi detail kegiatan. Gunakan status “draft” bila belum siap dipublikasikan." />
      <Alert error={sp.error} />
      <EventForm action={createEvent} session={s} submitLabel="Simpan Event" />
    </>
  );
}
