import Link from 'next/link';
import { getSession, isManager } from '@/lib/auth';
import { logout } from '@/app/actions/auth';
import { Container, InlineForm } from '@/components/ui/Layout';
import Button from '@/components/ui/Button';

const NAV_LINK = 'rounded-full px-3 py-1.5 text-[0.95rem] font-medium text-ink transition-colors hover:bg-mist';

export default async function Navbar() {
  const s = await getSession();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white print:hidden">
      <Container className="flex flex-wrap items-center gap-6 py-3">
        <Link href="/" className="flex items-center gap-2.5 text-[1.15rem] font-extrabold text-navy">
          <span className="grid size-[34px] place-items-center rounded-[10px] bg-linear-to-br from-navy to-royal font-extrabold text-white">
            E
          </span>
          EventKampus
        </Link>
        <nav className="flex flex-1 flex-wrap gap-1">
          <Link className={NAV_LINK} href="/">Beranda</Link>
          <Link className={NAV_LINK} href="/events">Event</Link>
          {isManager(s) && <Link className={NAV_LINK} href="/dashboard">Dashboard</Link>}
          {s?.role === 'peserta' && <Link className={NAV_LINK} href="/riwayat">Riwayat Saya</Link>}
          {s && <Link className={NAV_LINK} href="/profile">Profil</Link>}
        </nav>
        <div className="flex items-center gap-2.5">
          {s ? (
            <>
              <span className="text-[0.85rem] text-muted">
                {s.nama} · {s.role}
              </span>
              <InlineForm action={logout}>
                <Button variant="outline" size="sm">Keluar</Button>
              </InlineForm>
            </>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">Masuk</Button>
              <Button href="/register" size="sm">Daftar</Button>
            </>
          )}
        </div>
      </Container>
    </header>
  );
}
