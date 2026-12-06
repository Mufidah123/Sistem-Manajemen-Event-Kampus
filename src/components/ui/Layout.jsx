import { cn } from '@/lib/cn';

// Pembungkus halaman; `page` menambah jarak atas standar halaman.
export function Container({ page, className, ...props }) {
  return <div className={cn('mx-auto w-full max-w-[1140px] px-5', page && 'pt-8', className)} {...props} />;
}

const COLS = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

export function Grid({ cols = 3, className, ...props }) {
  return <div className={cn('grid gap-[1.1rem]', COLS[cols], className)} {...props} />;
}

// Baris tombol/aksi yang boleh turun baris
export function Actions({ className, ...props }) {
  return <div className={cn('flex flex-wrap items-center gap-1.5', className)} {...props} />;
}

export function InlineForm({ className, ...props }) {
  return <form className={cn('m-0 inline-flex items-center gap-1.5', className)} {...props} />;
}

export function Heading({ as: Tag = 'h2', className, ...props }) {
  const size = { h1: 'text-[2rem]', h2: 'text-[1.4rem]', h3: 'text-[1.1rem]' }[Tag];
  return <Tag className={cn('mb-2 font-bold leading-tight text-navy', size, className)} {...props} />;
}

export function PageHeader({ title, description, back, children, className }) {
  return (
    <div className={cn('mb-5 flex flex-wrap items-end justify-between gap-4', className)}>
      <div>
        {back}
        <Heading as="h1">{title}</Heading>
        {description && <p className="m-0 text-muted">{description}</p>}
      </div>
      {children}
    </div>
  );
}

// Tautan di dalam teks; pakai bersama next/link: <TextLink as={Link} href="...">
export function TextLink({ as: Tag = 'a', className, ...props }) {
  return <Tag className={cn('text-royal hover:underline', className)} {...props} />;
}
