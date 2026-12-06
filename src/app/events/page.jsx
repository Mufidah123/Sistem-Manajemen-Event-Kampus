import { listEvents, listKategori } from '@/lib/events';
import EventCard from '@/components/EventCard';
import Button from '@/components/ui/Button';
import Card, { EmptyState } from '@/components/ui/Card';
import { Actions, Container, Grid, PageHeader } from '@/components/ui/Layout';
import { TextField, SelectField } from '@/components/ui/Form';

export const metadata = { title: 'Daftar Event' };

export default async function EventsPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const f = {
    q: sp.q || '',
    kategori: sp.kategori || '',
    status: sp.status || '',
    dari: sp.dari || '',
    sampai: sp.sampai || '',
    sort: sp.sort || 'terdekat',
  };
  const [events, kategori] = await Promise.all([
    listEvents({ ...f, publicOnly: true }),
    listKategori(),
  ]);

  return (
    <Container page>
      <PageHeader title="Daftar Event" description="Temukan kegiatan kampus yang sesuai dengan minat Anda." />

      <Card
        as="form"
        method="GET"
        className="mb-5 grid grid-cols-1 items-end gap-2.5 sm:grid-cols-2 lg:grid-cols-[2fr_1.2fr_1.2fr_1fr_1fr_1.2fr_auto] [&_label]:text-[0.78rem]"
      >
        <TextField label="Cari nama event" name="q" defaultValue={f.q} placeholder="mis. Seminar AI" />
        <SelectField label="Kategori" name="kategori" defaultValue={f.kategori}>
          <option value="">Semua</option>
          {kategori.map((k) => (
            <option key={k.kategori_id} value={k.kategori_id}>{k.nama_kategori}</option>
          ))}
        </SelectField>
        <SelectField label="Status" name="status" defaultValue={f.status}>
          <option value="">Semua</option>
          <option value="dibuka">Dibuka</option>
          <option value="ditutup">Ditutup</option>
          <option value="selesai">Selesai</option>
        </SelectField>
        <TextField label="Dari tanggal" type="date" name="dari" defaultValue={f.dari} />
        <TextField label="Sampai tanggal" type="date" name="sampai" defaultValue={f.sampai} />
        <SelectField label="Urutkan" name="sort" defaultValue={f.sort}>
          <option value="terdekat">Tanggal terdekat</option>
          <option value="terbaru">Tanggal terjauh</option>
          <option value="judul">Nama (A–Z)</option>
        </SelectField>
        <Actions>
          <Button>Terapkan</Button>
          <Button href="/events" variant="ghost">Reset</Button>
        </Actions>
      </Card>

      <p className="text-sm text-muted">{events.length} event ditemukan</p>
      {events.length ? (
        <Grid cols={3}>
          {events.map((e) => <EventCard key={e.event_id} event={e} />)}
        </Grid>
      ) : (
        <EmptyState>Tidak ada event yang cocok dengan filter Anda.</EmptyState>
      )}
    </Container>
  );
}
