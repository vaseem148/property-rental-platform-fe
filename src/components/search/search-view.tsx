'use client';

import { ListIcon, MapIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { ListingCard } from '@/components/listings/listing-card';
import { ListingsMap } from '@/components/map';
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/states/states';
import { Button } from '@/components/ui/button';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { ListingFilters } from '@/lib/api/types';
import { areaName } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import { useAiSearch, useListings } from '@/lib/queries/listings';
import { compact, type FilterKey, parseFilters, toSearchParams } from '@/lib/search-params';
import { cn } from '@/lib/utils';
import { AiSearchBar } from './ai-search-bar';
import { FilterBar } from './filter-bar';
import { FilterChips, useFilterLabel } from './filter-chips';
import { Pagination } from './pagination';
import { SaveSearchButton } from './save-search-button';

/**
 * Two modes share one URL: `?q=...` asks the API to interpret free text (Claude or rules),
 * anything else is a structured search. Touching a filter after an AI search switches to
 * structured mode with the interpreted filters as the starting point.
 */
export function SearchView() {
  const t = useTranslations('search');
  const tc = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const label = useFilterLabel();

  const q = params.get('q')?.trim() ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const urlFilters = parseFilters(params);

  const ai = useAiSearch(q, page);
  const structured = useListings(urlFilters, page, !q);
  const active = q ? ai : structured;
  const results = q ? ai.data?.results : structured.data;
  const filters: ListingFilters = q ? compact(ai.data?.filters ?? {}) : urlFilters;

  const [view, setView] = useState<'list' | 'map'>('list');
  const [activeId, setActiveId] = useState<string | null>(null);

  const navigate = (next: URLSearchParams) => {
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };
  const applyFilters = (next: ListingFilters) => navigate(toSearchParams(next));
  const removeFilter = (key: FilterKey) => {
    const next = { ...filters };
    delete next[key];
    applyFilters(next);
  };
  const goToPage = (nextPage: number) => {
    navigate(
      toSearchParams(q ? {} : filters, {
        q: q || undefined,
        page: nextPage > 1 ? nextPage : undefined,
      }),
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const selectFromMap = (id: string) => {
    setActiveId(id);
    document
      .getElementById(`listing-${id}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const suggestedName =
    [
      filters.area && areaName(filters.area, locale),
      label('type', filters),
      label('bedrooms', filters),
    ]
      .filter(Boolean)
      .join(' · ') || t('saveSearchDefault');

  return (
    <div className="container-page grid gap-5 py-6 lg:max-w-none">
      <div className="grid gap-4">
        <AiSearchBar
          key={q}
          initialQuery={q}
          onSearch={(query) => navigate(new URLSearchParams({ q: query }))}
          className="max-w-3xl"
        />
        <FilterBar filters={filters} onChange={applyFilters} />
        <FilterChips
          filters={filters}
          source={q ? ai.data?.source : undefined}
          fallbackReason={ai.data?.fallbackReason}
          onRemove={removeFilter}
          onClear={() => applyFilters({})}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <h1 className="font-display text-2xl font-semibold">
          {results ? t('results', { count: results.total }) : tc('loading')}{' '}
          <span className="font-sans text-base font-normal text-muted-foreground">
            {filters.area ? t('inArea', { area: areaName(filters.area, locale) }) : t('allDubai')}
          </span>
        </h1>
        <div className="flex items-center gap-2">
          <SaveSearchButton filters={filters} suggestedName={suggestedName} />
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setView(view === 'list' ? 'map' : 'list')}
          >
            {view === 'list' ? <MapIcon /> : <ListIcon />}
            {view === 'list' ? t('showMap') : t('showList')}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section
          className={cn('grid content-start gap-8', view === 'map' && 'max-lg:hidden')}
          aria-busy={active.isFetching}
        >
          {active.isError ? (
            <ErrorState
              title={tc('errorTitle')}
              body={tc('errorBody')}
              action={
                <Button variant="outline" onClick={() => void active.refetch()}>
                  {tc('retry')}
                </Button>
              }
            />
          ) : !results ? (
            <CardGridSkeleton className="lg:grid-cols-2" />
          ) : results.items.length === 0 ? (
            <EmptyState title={t('noResultsTitle')} body={t('noResultsBody')} />
          ) : (
            <>
              <div
                className={cn(
                  'grid gap-x-6 gap-y-10 transition-opacity sm:grid-cols-2',
                  active.isFetching && 'opacity-60',
                )}
              >
                {results.items.map((listing, index) => (
                  <div
                    key={listing.id}
                    id={`listing-${listing.id}`}
                    onMouseEnter={() => setActiveId(listing.id)}
                    onMouseLeave={() => setActiveId(null)}
                    onFocus={() => setActiveId(listing.id)}
                  >
                    <ListingCard
                      listing={listing}
                      priority={index < 2}
                      highlighted={activeId === listing.id}
                    />
                  </div>
                ))}
              </div>
              <Pagination
                page={results.page}
                totalPages={results.totalPages}
                onPageChange={goToPage}
              />
              <p className="sr-only" aria-live="polite">
                {t('results', { count: results.total })} · {formatNumber(results.page, locale)}
              </p>
            </>
          )}
        </section>

        <aside
          className={cn(
            'overflow-hidden rounded-2xl border lg:sticky lg:top-20 lg:h-[calc(100dvh-6rem)]',
            view === 'list' ? 'max-lg:hidden' : 'h-[70dvh]',
          )}
        >
          <ListingsMap
            listings={results?.items ?? []}
            activeId={activeId}
            onSelect={selectFromMap}
          />
        </aside>
      </div>
    </div>
  );
}
