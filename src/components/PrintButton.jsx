'use client';

import Button from '@/components/ui/Button';

export default function PrintButton({ children = 'Cetak / Simpan PDF' }) {
  return (
    <Button type="button" variant="outline" size="sm" className="print:hidden" onClick={() => window.print()}>
      {children}
    </Button>
  );
}
