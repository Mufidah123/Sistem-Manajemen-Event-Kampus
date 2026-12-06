import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getEvent, canManage, listPeserta } from '@/lib/events';
import { csvEscape, formatTanggalWaktu } from '@/lib/format';

export async function GET(_req, { params }) {
  const { id } = await params;
  const session = await getSession();
  const ev = await getEvent(id);
  if (!session || !ev || !canManage(ev, session)) {
    return new NextResponse('Tidak diizinkan', { status: 403 });
  }

  const rows = await listPeserta(ev.event_id);
  const header = [
    'Nama', 'Email', 'NIM/NIP', 'Prodi/Instansi', 'No. Telepon',
    'Kode Tiket', 'Tanggal Daftar', 'Status Pendaftaran',
    'Status Kehadiran', 'Waktu Check-in', 'Diverifikasi Oleh', 'Keterangan',
    'Rating', 'Ulasan',
  ];
  const lines = [header.map(csvEscape).join(',')];
  for (const p of rows) {
    const aktif = p.status_pendaftaran === 'terdaftar';
    lines.push(
      [
        p.nama_lengkap, p.email, p.nim_nip, p.instansi_prodi, p.no_telepon,
        p.kode_tiket, formatTanggalWaktu(p.tanggal_daftar), p.status_pendaftaran,
        aktif ? p.status_kehadiran || 'belum dicatat' : '-',
        p.waktu_checkin ? formatTanggalWaktu(p.waktu_checkin) : '',
        p.verifikator, p.keterangan,
        p.rating, p.komentar,
      ]
        .map(csvEscape)
        .join(',')
    );
  }

  const slug = ev.judul_event.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return new NextResponse('﻿' + lines.join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="laporan-${slug || ev.event_id}.csv"`,
    },
  });
}
