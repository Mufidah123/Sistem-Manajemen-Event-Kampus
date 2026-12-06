import { cn } from '@/lib/cn';

const TONES = {
  soft: 'bg-mist text-royal',
  gray: 'bg-fog text-muted',
  ok: 'bg-ok-bg text-ok',
  warn: 'bg-warn-bg text-warn',
  bad: 'bg-bad-bg text-bad',
  blue: 'bg-pale text-navy',
};

export default function Badge({ tone = 'soft', className, ...props }) {
  return (
    <span
      className={cn('inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold', TONES[tone], className)}
      {...props}
    />
  );
}

export function Chip({ label, count }) {
  return (
    <span className="rounded-full bg-mist px-3 py-1 text-[0.88rem] font-semibold text-navy">
      {label}
      {count != null && <b className="ml-1 text-royal">{count}</b>}
    </span>
  );
}

// data: { label: jumlah }
export function ChipList({ data, empty = '-' }) {
  const entries = Object.entries(data);
  if (!entries.length) return <span className="text-muted">{empty}</span>;
  return (
    <div className="flex flex-wrap gap-2">
      {entries.map(([k, v]) => (
        <Chip key={k} label={k} count={v} />
      ))}
    </div>
  );
}
