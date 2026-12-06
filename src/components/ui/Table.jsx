import { cn } from '@/lib/cn';

export function TableWrap({ className, ...props }) {
  return (
    <div
      className={cn('overflow-x-auto rounded-card border border-line bg-white shadow-card print:shadow-none', className)}
      {...props}
    />
  );
}

export function Table({ className, ...props }) {
  return <table className={cn('w-full border-collapse text-[0.92rem]', className)} {...props} />;
}

export function Th({ className, ...props }) {
  return <th className={cn('whitespace-nowrap bg-mist px-3.5 py-2.5 text-left font-bold text-navy', className)} {...props} />;
}

export function Tr({ muted, className, ...props }) {
  return <tr className={cn(muted && 'bg-[#fafbfd] text-muted', className)} {...props} />;
}

export function Td({ className, ...props }) {
  return <td className={cn('border-t border-line px-3.5 py-2.5 align-middle', className)} {...props} />;
}

// Teks kecil abu-abu di bawah isi sel
export function Sub({ className, ...props }) {
  return <div className={cn('text-sm text-muted', className)} {...props} />;
}
