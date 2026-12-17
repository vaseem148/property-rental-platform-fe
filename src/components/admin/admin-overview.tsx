'use client';

import {
  CalendarClockIcon,
  ClipboardCheckIcon,
  HomeIcon,
  MessagesSquareIcon,
  UsersIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { HorizontalBarChart } from '@/components/charts/horizontal-bar-chart';
import { StatCard } from '@/components/charts/stat-card';
import { ErrorState, PageHeader } from '@/components/states/states';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { areaName } from '@/lib/constants';
import { formatAed, formatNumber } from '@/lib/format';
import { useAdminStats } from '@/lib/queries/admin';

export function AdminOverview() {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const locale = useLocale();
  const { data, isPending, isError } = useAdminStats();
  const n = (value: number) => formatNumber(value, locale);

  return (
    <>
      <PageHeader title={t('overviewTitle')} />
      {isError ? (
        <ErrorState title={tc('errorTitle')} body={tc('errorBody')} />
      ) : isPending ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <Link
              href="/admin/listings"
              className="rounded-2xl ring-ring/50 outline-none focus-visible:ring-[3px]"
            >
              <StatCard
                label={t('pendingReview')}
                value={n(data.listings.pendingReview)}
                icon={ClipboardCheckIcon}
                className={data.listings.pendingReview > 0 ? 'border-accent bg-sand/40' : undefined}
              />
            </Link>
            <StatCard label={t('listings')} value={n(data.listings.active)} icon={HomeIcon} />
            <StatCard label={t('users')} value={n(data.users.total)} icon={UsersIcon} />
            <StatCard
              label={t('viewings')}
              value={n(data.viewings.total)}
              icon={CalendarClockIcon}
            />
            <StatCard label={t('messages')} value={n(data.messages)} icon={MessagesSquareIcon} />
          </div>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader>
                <CardTitle>{t('byArea')}</CardTitle>
              </CardHeader>
              <CardContent>
                <HorizontalBarChart
                  valueLabel={t('avgRent')}
                  color="var(--chart-2)"
                  formatValue={(value) => formatAed(value, locale, { compact: true })}
                  data={[...data.byArea]
                    .sort((a, b) => b.avgRent - a.avgRent)
                    .map((row) => ({
                      label: `${areaName(row.area, locale)} (${n(row.listings)})`,
                      value: row.avgRent,
                    }))}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{t('users')}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm">
                <Row label={t('tenants')} value={n(data.users.tenants)} />
                <Row label={t('agents')} value={n(data.users.agents)} />
                <Row label={t('roles.admin')} value={n(data.users.admins)} />
                <hr />
                <Row label={t('tabs.draft')} value={n(data.listings.draft)} />
                <Row label={t('tabs.rented')} value={n(data.listings.rented)} />
                <Row label={t('conversations')} value={n(data.conversations)} />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}
