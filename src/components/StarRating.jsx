import { cn } from '@/lib/cn';
import { formatRating } from '@/lib/format';

// Tampilan bintang read-only; mendukung nilai desimal (mis. 4.3).
export default function StarRating({ value = 0, count, size = 'text-base', showValue = true, className }) {
  const pct = Math.max(0, Math.min(100, (Number(value) / 5) * 100));
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className={cn('relative inline-block leading-none tracking-wider', size)} aria-hidden="true">
        <span className="text-line">★★★★★</span>
        <span className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-star" style={{ width: `${pct}%` }}>
          ★★★★★
        </span>
      </span>
      <span className="sr-only">Rating {formatRating(value)} dari 5</span>
      {showValue && <span className="text-sm font-semibold text-navy">{formatRating(value)}</span>}
      {count != null && <span className="text-sm text-muted">({count})</span>}
    </span>
  );
}
