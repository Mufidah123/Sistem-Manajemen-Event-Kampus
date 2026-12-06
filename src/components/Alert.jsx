import { cn } from '@/lib/cn';

export default function Alert({ error, success, flush, className }) {
  if (!error && !success) return null;
  return (
    <div
      role="alert"
      className={cn(
        flush ? '' : 'mb-4',
        'animate-pop rounded-[10px] border px-4 py-3 font-medium',
        error ? 'border-bad-line bg-bad-bg text-bad' : 'border-ok-line bg-ok-bg text-ok',
        className
      )}
    >
      {error || success}
    </div>
  );
}
