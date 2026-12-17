import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StatCard({
  label,
  value,
  icon: Icon,
  className,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <div className={cn('grid gap-2 rounded-2xl border bg-card p-5', className)}>
      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        {label}
        {Icon && <Icon className="size-4 text-gold" />}
      </div>
      <p className="font-display text-3xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
