import { Container, Heading } from '@/components/ui/Layout';
import { EmptyState } from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function NotFound() {
  return (
    <Container page>
      <EmptyState>
        <Heading as="h1">404</Heading>
        <p>Halaman atau event yang Anda cari tidak ditemukan.</p>
        <Button href="/events">Ke Daftar Event</Button>
      </EmptyState>
    </Container>
  );
}
