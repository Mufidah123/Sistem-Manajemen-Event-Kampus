import { cn } from '@/lib/cn';

// className menggantikan margin bawaan (mb-1.5), mis. className="mb-0"
export default function Progress({ value = 0, full, className = 'mb-1.5' }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('h-2 overflow-hidden rounded-full bg-mist', className)}>
      <span
        className={cn(
          'block h-full rounded-full transition-[width] duration-700',
          full || pct >= 100 ? 'bg-bad' : 'bg-linear-to-r from-royal to-steel'
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
