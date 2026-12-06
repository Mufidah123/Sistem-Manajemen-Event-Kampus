import Badge from '@/components/ui/Badge';

const MAP = {
  draft: ['Draft', 'gray'],
  dibuka: ['Dibuka', 'ok'],
  ditutup: ['Ditutup', 'warn'],
  selesai: ['Selesai', 'blue'],
  terdaftar: ['Terdaftar', 'ok'],
  dibatalkan: ['Dibatalkan', 'bad'],
  hadir: ['Hadir', 'ok'],
  tidak_hadir: ['Tidak hadir', 'bad'],
  belum: ['Belum dicatat', 'gray'],
};

export default function StatusBadge({ status }) {
  const [label, tone] = MAP[status] || [status, 'gray'];
  return <Badge tone={tone}>{label}</Badge>;
}
