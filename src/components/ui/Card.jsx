import { cn } from '@/lib/cn';
import { Heading } from './Layout';

export default function Card({ as: Tag = 'div', className, ...props }) {
  return (
    <Tag
      className={cn('rounded-card border border-line bg-white p-5 shadow-card print:shadow-none', className)}
      {...props}
    />
  );
}

export function StatCard({ value, label, className }) {
  return (
    <Card className={cn('animate-fade-up border-l-[5px] border-l-royal', className)}>
      <div className="text-[2rem] font-extrabold leading-none text-navy">{value}</div>
      <div className="mt-1.5 text-[0.9rem] text-muted">{label}</div>
    </Card>
  );
}

export function EmptyState({ children, className }) {
  return <Card className={cn('px-4 py-10 text-center text-muted', className)}>{children}</Card>;
}

// Kartu form login/daftar yang di tengah halaman
export function AuthCard({ title, subtitle, wide, children }) {
  return (
    <div className="mx-auto w-full max-w-[1140px] px-5">
      <Card className={cn('mx-auto mt-12 animate-fade-up', wide ? 'max-w-[640px]' : 'max-w-[460px]')}>
        <Heading as="h1">{title}</Heading>
        <p className="mb-3 text-muted">{subtitle}</p>
        {children}
      </Card>
    </div>
  );
}
