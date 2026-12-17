import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { ViewingStatus } from '@/lib/api/types';

const VARIANT: Record<
  ViewingStatus,
  'success' | 'warning' | 'destructive' | 'secondary' | 'accent'
> = {
  requested: 'accent',
  approved: 'success',
  reschedule_proposed: 'warning',
  declined: 'destructive',
  cancelled: 'secondary',
};

export function ViewingStatusBadge({ status }: { status: ViewingStatus }) {
  const t = useTranslations('viewing.status');
  return <Badge variant={VARIANT[status]}>{t(status)}</Badge>;
}
