'use client';

import { CalendarClockIcon, EyeIcon, HomeIcon, MessageCircleIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { HorizontalBarChart } from '@/components/charts/horizontal-bar-chart';
import { StatCard } from '@/components/charts/stat-card';
import { ViewsLeadsChart } from '@/components/charts/views-leads-chart';
import { ErrorState, PageHeader } from '@/components/states/states';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber } from '@/lib/format';
import { useAnalytics } from '@/lib/queries/agent';

const RANGES = [7, 30, 90] as const;

export function AgentOverview() {
  const t = useTranslations('agent');
  const tc = useTranslations('common');
  const locale = useLocale();
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const { data, isPending, isError } = useAnalytics(days);

  return (
    <>
      <PageHeader
        title={t('overviewTitle')}
        subtitle={t('overviewSubtitle')}
        action={
          <Segmented
            label={t('range', { days })}
            value={days}
            onChange={setDays}
            options={RANGES.map((range) => ({
              value: range,
              label: t('range', { days: formatNumber(range, locale) }),
            }))}
          />
        }
      />
      {isError ? (
        <ErrorState title={tc('errorTitle')} body={tc('errorBody')} />
      ) : (
        <div className="grid gap-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {isPending ? (
              Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-28 rounded-2xl" />
              ))
            ) : (
              <>
                <StatCard
                  label={t('activeListings')}
                  value={formatNumber(data.totals.active, locale)}
                  icon={HomeIcon}
                />
                <StatCard
                  label={t('views')}
                  value={formatNumber(data.totals.views, locale)}
                  icon={EyeIcon}
                />
                <StatCard
                  label={t('leads')}
                  value={formatNumber(data.totals.leads, locale)}
                  icon={MessageCircleIcon}
                />
                <StatCard
                  label={t('pendingViewings')}
                  value={formatNumber(data.totals.pendingViewings, locale)}
                  icon={CalendarClockIcon}
                />
              </>
            )}
          </div>
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader>
                <CardTitle>{t('viewsAndLeads')}</CardTitle>
              </CardHeader>
              <CardContent>
                {isPending ? (
                  <Skeleton className="h-[300px]" />
                ) : (
                  <ViewsLeadsChart
                    data={data.series}
                    labels={{ views: t('views'), leads: t('leads') }}
                  />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{t('topListings')}</CardTitle>
              </CardHeader>
              <CardContent>
                {isPending ? (
                  <Skeleton className="h-[300px]" />
                ) : data.perListing.every((item) => item.views === 0) ? (
                  <p className="py-16 text-center text-sm text-muted-foreground">{t('noData')}</p>
                ) : (
                  <HorizontalBarChart
                    valueLabel={t('views')}
                    data={[...data.perListing]
                      .sort((a, b) => b.views - a.views)
                      .slice(0, 7)
                      .map((item) => ({
                        label: locale === 'ar' ? item.titleAr : item.titleEn,
                        value: item.views,
                      }))}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
