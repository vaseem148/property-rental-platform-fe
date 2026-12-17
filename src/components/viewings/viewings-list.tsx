'use client';

import { CalendarIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/states/states';
import { Button } from '@/components/ui/button';
import type { Viewing } from '@/lib/api/types';
import { useViewings } from '@/lib/queries/viewings';
import { ViewingCard } from './viewing-card';

const OPEN = new Set(['requested', 'approved', 'reschedule_proposed']);

export function ViewingsList({ perspective }: { perspective: 'tenant' | 'agent' }) {
  const t = useTranslations('viewing');
  const tc = useTranslations('common');
  const { data, isPending, isError, refetch } = useViewings();
  // Fixed per mount so grouping doesn't shift between renders.
  const [now] = useState(() => Date.now());

  if (isPending) return <CardGridSkeleton count={2} className="lg:grid-cols-1" />;
  if (isError) {
    return (
      <ErrorState
        title={tc('errorTitle')}
        action={
          <Button variant="outline" onClick={() => void refetch()}>
            {tc('retry')}
          </Button>
        }
      />
    );
  }
  if (data.length === 0) {
    return (
      <EmptyState
        icon={CalendarIcon}
        title={t('empty')}
        body={perspective === 'tenant' ? t('emptyTenant') : t('emptyAgent')}
      />
    );
  }

  const upcoming = data.filter(
    (viewing) => OPEN.has(viewing.status) && new Date(viewing.scheduledAt).getTime() >= now,
  );
  const past = data.filter((viewing) => !upcoming.includes(viewing));

  return (
    <div className="grid gap-10">
      <Group title={t('upcoming')} viewings={upcoming} perspective={perspective} />
      <Group title={t('past')} viewings={past} perspective={perspective} />
    </div>
  );
}

function Group({
  title,
  viewings,
  perspective,
}: {
  title: string;
  viewings: Viewing[];
  perspective: 'tenant' | 'agent';
}) {
  if (viewings.length === 0) return null;
  return (
    <section className="grid gap-4">
      <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      <div className="grid gap-4">
        {viewings.map((viewing) => (
          <ViewingCard key={viewing.id} viewing={viewing} perspective={perspective} />
        ))}
      </div>
    </section>
  );
}
