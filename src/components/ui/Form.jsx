import { cn } from '@/lib/cn';
import Card from './Card';

const CONTROL =
  'rounded-[10px] border border-line bg-white text-ink focus:border-royal focus:outline-2 focus:outline-steel disabled:bg-mist disabled:text-muted';

// compact: untuk kontrol di dalam tabel / baris filter (lebar mengikuti className pemanggil)
const controlClass = (compact, className) =>
  cn(CONTROL, compact ? 'px-2.5 py-1.5 text-sm' : 'w-full px-3 py-2.5', className);

export function Input({ compact, className, ...props }) {
  return <input className={controlClass(compact, className)} {...props} />;
}

export function Select({ compact, className, ...props }) {
  return <select className={controlClass(compact, className)} {...props} />;
}

export function Textarea({ className, ...props }) {
  return <textarea className={controlClass(false, cn('min-h-[130px] resize-y', className))} {...props} />;
}

export function Field({ label, htmlFor, hint, full, className, children }) {
  return (
    <div className={cn('grid gap-1.5', full && 'col-span-full', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-[0.9rem] font-semibold text-navy">
          {label}
        </label>
      )}
      {children}
      {hint && <small className="text-muted">{hint}</small>}
    </div>
  );
}

// Label + kontrol dalam satu komponen (id otomatis = name)
export function TextField({ label, hint, full, className, id, ...props }) {
  const fid = id ?? props.name;
  return (
    <Field label={label} htmlFor={fid} hint={hint} full={full} className={className}>
      <Input id={fid} {...props} />
    </Field>
  );
}

export function SelectField({ label, hint, full, className, id, children, ...props }) {
  const fid = id ?? props.name;
  return (
    <Field label={label} htmlFor={fid} hint={hint} full={full} className={className}>
      <Select id={fid} {...props}>
        {children}
      </Select>
    </Field>
  );
}

export function TextareaField({ label, hint, full, className, id, ...props }) {
  const fid = id ?? props.name;
  return (
    <Field label={label} htmlFor={fid} hint={hint} full={full} className={className}>
      <Textarea id={fid} {...props} />
    </Field>
  );
}

// Grid 2 kolom untuk field form
export function FormGrid({ className, ...props }) {
  return <div className={cn('grid grid-cols-1 gap-4 md:grid-cols-2', className)} {...props} />;
}

// Kartu berisi <form> dengan jarak antar field standar
export function FormCard({ className, ...props }) {
  return <Card as="form" className={cn('grid gap-4', className)} {...props} />;
}

// Kartu filter satu baris (GET) untuk halaman dashboard
export function FilterBar({ className, ...props }) {
  return <Card as="form" method="GET" className={cn('mb-5 flex flex-wrap items-center gap-1.5', className)} {...props} />;
}
