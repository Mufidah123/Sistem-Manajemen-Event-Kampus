import { query } from '@/lib/db';
import { listKategori } from '@/lib/events';
import { STATUS_EVENT, toInputValue } from '@/lib/format';
import { FormCard, FormGrid, TextField, SelectField, TextareaField } from '@/components/ui/Form';
import { Actions } from '@/components/ui/Layout';
import Button from '@/components/ui/Button';

export default async function EventForm({ action, event, session, submitLabel = 'Simpan' }) {
  const kategori = await listKategori();
  const organizers =
    session.role === 'admin' && !event
      ? await query("SELECT user_id, nama_lengkap FROM users WHERE role IN ('penyelenggara','admin') ORDER BY nama_lengkap")
      : [];

  return (
    <FormCard action={action}>
      {event && <input type="hidden" name="event_id" value={event.event_id} />}
      <FormGrid>
        <TextField full label="Judul event *" name="judul_event" required maxLength={150} defaultValue={event?.judul_event || ''} />

        <SelectField label="Kategori *" name="kategori_id" required defaultValue={event?.kategori_id || ''}>
          <option value="" disabled>Pilih kategori</option>
          {kategori.map((k) => (
            <option key={k.kategori_id} value={k.kategori_id}>{k.nama_kategori}</option>
          ))}
        </SelectField>

        <SelectField label="Status *" name="status_event" defaultValue={event?.status_event || 'draft'}>
          {STATUS_EVENT.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </SelectField>

        {organizers.length > 0 && (
          <SelectField full label="Penyelenggara *" name="penyelenggara_id" defaultValue={session.userId}>
            {organizers.map((o) => (
              <option key={o.user_id} value={o.user_id}>{o.nama_lengkap}</option>
            ))}
          </SelectField>
        )}

        <TextareaField full label="Deskripsi *" name="deskripsi" required defaultValue={event?.deskripsi || ''} />
        <TextField full label="Lokasi *" name="lokasi" required maxLength={150} defaultValue={event?.lokasi || ''} />

        <TextField label="Tanggal & waktu mulai *" name="tanggal_mulai" type="datetime-local" required defaultValue={toInputValue(event?.tanggal_mulai)} />
        <TextField label="Tanggal & waktu selesai *" name="tanggal_selesai" type="datetime-local" required defaultValue={toInputValue(event?.tanggal_selesai)} />

        <TextField
          label="Kuota peserta *"
          name="kuota"
          type="number"
          min={1}
          required
          defaultValue={event?.kuota || ''}
          hint={event ? `Saat ini terdaftar: ${event.terdaftar} peserta.` : undefined}
        />
      </FormGrid>
      <Actions>
        <Button>{submitLabel}</Button>
        <Button href="/dashboard/events" variant="ghost">Batal</Button>
      </Actions>
    </FormCard>
  );
}
