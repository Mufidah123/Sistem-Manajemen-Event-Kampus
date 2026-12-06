import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { formatRentang, formatTanggalWaktu } from '@/lib/format';
import { canReview } from '@/lib/ulasan';
import StatusBadge from '@/components/StatusBadge';
import StarRating from '@/components/StarRating';
import Button from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Card';
import { Container, PageHeader, TextLink } from '@/components/ui/Layout';
import { Table, TableWrap, Td, Th, Tr, Sub } from '@/components/ui/Table';

export const metadata = { title: 'Riwayat Event' };

export default async function RiwayatPage() {
  const s = await requireUser();
  const rows = await query(
    `SELECT p.pendaftaran_id, p.kode_tiket, p.tanggal_daftar, p.status_pendaftaran,
            e.event_id, e.judul_event, e.lokasi, e.tanggal_mulai, e.tanggal_selesai, e.status_event,
            k.nama_kategori, h.status_kehadiran, h.waktu_checkin, ul.rating
     FROM pendaftaran p
     JOIN events e ON e.event_id = p.event_id
     JOIN kategori_event k ON k.kategori_id = e.kategori_id
     LEFT JOIN kehadiran h ON h.pendaftaran_id = p.pendaftaran_id
     LEFT JOIN ulasan ul ON ul.pendaftaran_id = p.pendaftaran_id
     WHERE p.peserta_id = $1
     ORDER BY e.tanggal_mulai DESC`,
    [s.userId]
  );

  const ikut = rows.filter((r) => r.status_pendaftaran === 'terdaftar');
  const hadir = ikut.filter((r) => r.status_kehadiran === 'hadir').length;

  return (
    <Container page>
      <PageHeader title="Riwayat Event Saya" description={`${ikut.length} pendaftaran aktif · ${hadir} kali hadir`}>
        <Button href="/events">Cari Event Baru</Button>
      </PageHeader>

      {rows.length ? (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Event</Th>
                <Th>Waktu</Th>
                <Th>Kode Tiket</Th>
                <Th>Status Daftar</Th>
                <Th>Kehadiran</Th>
                <Th>Ulasan</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Tr key={r.pendaftaran_id} muted={r.status_pendaftaran === 'dibatalkan'}>
                  <Td>
                    <TextLink as={Link} href={`/events/${r.event_id}`}><strong>{r.judul_event}</strong></TextLink>
                    <Sub>{r.nama_kategori} · {r.lokasi}</Sub>
                  </Td>
                  <Td className="text-sm">{formatRentang(r.tanggal_mulai, r.tanggal_selesai)}</Td>
                  <Td><code>{r.kode_tiket}</code></Td>
                  <Td>
                    <StatusBadge status={r.status_pendaftaran} />
                    <Sub>{formatTanggalWaktu(r.tanggal_daftar)}</Sub>
                  </Td>
                  <Td>
                    {r.status_pendaftaran === 'terdaftar' ? (
                      <>
                        <StatusBadge status={r.status_kehadiran || 'belum'} />
                        {r.waktu_checkin && <Sub>{formatTanggalWaktu(r.waktu_checkin)}</Sub>}
                      </>
                    ) : (
                      '-'
                    )}
                  </Td>
                  <Td>
                    {r.rating ? (
                      <StarRating value={r.rating} showValue={false} />
                    ) : canReview(r, r) ? (
                      <TextLink as={Link} href={`/events/${r.event_id}#ulasan`} className="text-sm font-semibold">
                        Beri ulasan
                      </TextLink>
                    ) : (
                      '-'
                    )}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      ) : (
        <EmptyState>
          Anda belum pernah mendaftar event. <TextLink as={Link} href="/events">Jelajahi event</TextLink>
        </EmptyState>
      )}
    </Container>
  );
}
