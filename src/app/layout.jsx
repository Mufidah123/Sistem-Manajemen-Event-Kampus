import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: {
    default: 'Sistem Manajemen Event Kampus',
    template: '%s | SIMAK-Event',
  },
  description:
    'Platform pengelolaan event kampus: pendaftaran peserta, presensi QR Code, rating & ulasan, dan laporan kegiatan.',
};

// Seluruh halaman membaca data dinamis (database & sesi login)
export const dynamic = 'force-dynamic';

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="bg-mist font-sans leading-[1.55] text-ink antialiased print:bg-white">
        <Navbar />
        <main className="min-h-[70vh] pb-12">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
