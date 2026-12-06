import { requireUser } from '@/lib/auth';
import SideNav from '@/components/SideNav';
import { Container } from '@/components/ui/Layout';

export default async function DashboardLayout({ children }) {
  const s = await requireUser(['admin', 'penyelenggara']);
  const items = [
    { href: '/dashboard', label: 'Ringkasan', exact: true },
    { href: '/dashboard/events', label: 'Kelola Event' },
    { href: '/dashboard/laporan', label: 'Laporan' },
  ];
  if (s.role === 'admin') items.push({ href: '/dashboard/users', label: 'Pengguna' });

  return (
    <Container page className="grid grid-cols-1 items-start gap-6 md:grid-cols-[220px_1fr] print:block print:pt-0">
      <SideNav items={items} />
      <section>{children}</section>
    </Container>
  );
}
