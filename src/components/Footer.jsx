import Link from 'next/link';
import { Container } from '@/components/ui/Layout';

export default function Footer() {
  return (
    <footer className="mt-8 bg-navy py-8 text-footer-text print:hidden">
      <Container className="flex flex-wrap justify-between gap-4">
        <div>
          <strong className="text-white">SIMAK-Event</strong>
          <div className="text-sm">Sistem Manajemen Event Kampus · Kelompok 6</div>
        </div>
        <div className="text-sm [&_a]:text-white">
          <Link href="/events">Jelajahi Event</Link> · <Link href="/register">Buat Akun</Link>
        </div>
      </Container>
    </footer>
  );
}
