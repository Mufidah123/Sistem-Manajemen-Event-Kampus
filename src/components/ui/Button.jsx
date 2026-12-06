import Link from 'next/link';
import { cn } from '@/lib/cn';

const BASE =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 border border-transparent font-semibold no-underline transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS = {
  primary: 'bg-royal text-white hover:bg-navy',
  outline: 'border-steel bg-white text-royal hover:bg-mist',
  ghost: 'bg-transparent text-navy hover:bg-mist',
  danger: 'border-bad-line bg-white text-bad hover:bg-bad-bg',
  light: 'bg-white text-navy hover:bg-mist',
  glass: 'border-steel bg-transparent text-white hover:bg-white/10',
};

const SIZES = {
  md: 'rounded-[10px] px-[1.1rem] py-[0.6rem]',
  sm: 'rounded-lg px-3 py-1.5 text-sm',
};

export function buttonClass({ variant = 'primary', size = 'md', block, className } = {}) {
  return cn(BASE, VARIANTS[variant], SIZES[size], block && 'w-full', className);
}

// <Button href="/x"> -> Link Next.js, <Button href="/api/x" external> -> <a> biasa, tanpa href -> <button>
export default function Button({ href, external, variant, size, block, className, ...props }) {
  const cls = buttonClass({ variant, size, block, className });
  if (href && external) return <a href={href} className={cls} {...props} />;
  if (href) return <Link href={href} className={cls} {...props} />;
  return <button className={cls} {...props} />;
}
