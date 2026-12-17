import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn('group inline-flex items-baseline gap-2', className)}
      aria-label="Sakan"
    >
      <span className="font-display text-2xl font-semibold tracking-tight">Sakan</span>
      <span
        className="font-arabic text-lg text-gold transition-colors group-hover:text-accent"
        lang="ar"
      >
        سكن
      </span>
    </Link>
  );
}
