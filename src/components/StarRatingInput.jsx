'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

const LABELS = ['', 'Buruk', 'Kurang', 'Cukup', 'Bagus', 'Sangat bagus'];

// Input bintang interaktif; nilai dikirim lewat <input type="hidden" name="rating">
export default function StarRatingInput({ name = 'rating', defaultValue = 0 }) {
  const [value, setValue] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div>
      <input type="hidden" name={name} value={value || ''} />
      <div role="radiogroup" aria-label="Rating" className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} bintang`}
            onClick={() => setValue(n)}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            className={cn(
              'cursor-pointer text-4xl leading-none transition-transform duration-150 hover:scale-125 focus-visible:scale-125 focus-visible:outline-2 focus-visible:outline-steel',
              n <= shown ? 'text-star' : 'text-line'
            )}
          >
            ★
          </button>
        ))}
      </div>
      <p className="mt-1 min-h-5 text-sm text-muted">
        {shown ? `${shown}/5 · ${LABELS[shown]}` : 'Pilih jumlah bintang'}
      </p>
    </div>
  );
}
