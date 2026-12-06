'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';

export default function SideNav({ items }) {
  const pathname = usePathname();
  return (
    <nav className="grid auto-cols-max grid-flow-col gap-1 overflow-x-auto rounded-card border border-line bg-white p-2.5 shadow-card md:sticky md:top-[76px] md:auto-cols-auto md:grid-flow-row print:hidden">
      {items.map((it) => {
        const active = it.exact ? pathname === it.href : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              'whitespace-nowrap rounded-[10px] px-3.5 py-2.5 font-semibold transition-colors',
              active ? 'bg-navy text-white' : 'text-ink hover:bg-mist'
            )}
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
