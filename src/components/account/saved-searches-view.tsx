'use client';

import { BookmarkIcon, SearchIcon, Trash2Icon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useFilterLabel } from '@/components/search/filter-chips';
import { CardGridSkeleton, EmptyState, ErrorState, PageHeader } from '@/components/states/states';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { formatDate } from '@/lib/format';
import { useDeleteSavedSearch, useSavedSearches } from '@/lib/queries/saved-searches';
import { FILTER_KEYS, toSearchParams } from '@/lib/search-params';

export function SavedSearchesView() {
  const t = useTranslations('account');
  const tc = useTranslations('common');
  const locale = useLocale();
  const label = useFilterLabel();
  const { data, isPending, isError, refetch } = useSavedSearches();
  const remove = useDeleteSavedSearch();

  return (
    <>
      <PageHeader title={t('searchesTitle')} />
      {isPending ? (
        <CardGridSkeleton count={2} />
      ) : isError ? (
        <ErrorState
          title={tc('errorTitle')}
          action={
            <Button variant="outline" onClick={() => void refetch()}>
              {tc('retry')}
            </Button>
          }
        />
      ) : data.length === 0 ? (
        <EmptyState icon={BookmarkIcon} title={t('searchesEmpty')} body={t('searchesEmptyBody')} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.map((search) => {
            const chips = FILTER_KEYS.map((key) => label(key, search.filters)).filter(Boolean);
            return (
              <li key={search.id} className="grid gap-4 rounded-2xl border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{search.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      {t('savedOn', { date: formatDate(search.createdAt, locale) })}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={tc('delete')}
                    disabled={remove.isPending}
                    onClick={() =>
                      remove.mutate(search.id, {
                        onSuccess: () => toast.success(t('searchDeleted')),
                      })
                    }
                  >
                    <Trash2Icon />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {chips.map((chip) => (
                    <span key={chip} className="rounded-full bg-sand/50 px-2.5 py-1 text-xs">
                      {chip}
                    </span>
                  ))}
                </div>
                <Button variant="outline" size="sm" className="w-fit" asChild>
                  <Link href={`/search?${toSearchParams(search.filters).toString()}`}>
                    <SearchIcon />
                    {t('runSearch')}
                  </Link>
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
