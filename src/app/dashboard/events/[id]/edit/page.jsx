import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getEvent, canManage } from '@/lib/events';
import { updateEvent } from '@/app/actions/events';
import EventForm from '@/components/EventForm';
import Alert from '@/components/Alert';
import { PageHeader } from '@/components/ui/Layout';

export const metadata = { title: 'Edit Event' };

export default async function EditEventPage({ params, searchParams }) {
  const { id } = await params;
  const sp = (await searchParams) || {};
  const s = await requireUser(['admin', 'penyelenggara']);
  const ev = await getEvent(id);
  if (!ev || !canManage(ev, s)) redirect('/dashboard/events');

  return (
    <>
      <PageHeader title="Edit Event" description={ev.judul_event} />
      <Alert error={sp.error} />
      <EventForm action={updateEvent} event={ev} session={s} submitLabel="Simpan Perubahan" />
    </>
  );
}
