'use client';

import { useLocale, useTranslations } from 'next-intl';
import { NativeSelect } from '@/components/ui/input';
import { ToggleChip } from '@/components/ui/toggle-chip';
import type { ListingFilters } from '@/lib/api/types';
import { AREAS, areaName, PROPERTY_TYPES, SORT_OPTIONS } from '@/lib/constants';
import { formatAed } from '@/lib/format';
import { compact } from '@/lib/search-params';

const BUDGETS = [50_000, 75_000, 100_000, 150_000, 200_000, 300_000, 500_000];
const BEDROOM_OPTIONS = ['0', '1', '2', '3', '4+'] as const;

function bedroomValue(filters: ListingFilters): string {
  if (filters.bedrooms !== undefined)
    return filters.bedrooms >= 4 ? '4+' : String(filters.bedrooms);
  if (filters.minBedrooms !== undefined) return filters.minBedrooms >= 4 ? '4+' : '';
  return '';
}

export function FilterBar({
  filters,
  onChange,
}: {
  filters: ListingFilters;
  onChange: (filters: ListingFilters) => void;
}) {
  const t = useTranslations('search');
  const tl = useTranslations('listing');
  const tc = useTranslations('common');
  const locale = useLocale();

  const set = (patch: Partial<ListingFilters>) => onChange(compact({ ...filters, ...patch }));
  const toNumber = (value: string) => (value === '' ? undefined : Number(value));

  return (
    <div className="flex [scrollbar-width:none] gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible">
      <NativeSelect
        aria-label={t('area')}
        value={filters.area ?? ''}
        onChange={(event) =>
          set({ area: (event.target.value || undefined) as ListingFilters['area'] })
        }
        className="w-auto min-w-44"
      >
        <option value="">{t('anyArea')}</option>
        {AREAS.map((area) => (
          <option key={area.slug} value={area.slug}>
            {areaName(area.slug, locale)}
          </option>
        ))}
      </NativeSelect>

      <NativeSelect
        aria-label={t('type')}
        value={filters.type ?? ''}
        onChange={(event) =>
          set({ type: (event.target.value || undefined) as ListingFilters['type'] })
        }
        className="w-auto"
      >
        <option value="">{t('anyType')}</option>
        {PROPERTY_TYPES.map((type) => (
          <option key={type} value={type}>
            {tl(`types.${type}`)}
          </option>
        ))}
      </NativeSelect>

      <NativeSelect
        aria-label={t('bedrooms')}
        value={bedroomValue(filters)}
        onChange={(event) => {
          const value = event.target.value;
          if (value === '') set({ bedrooms: undefined, minBedrooms: undefined });
          else if (value === '4+') set({ bedrooms: undefined, minBedrooms: 4 });
          else set({ bedrooms: Number(value), minBedrooms: undefined });
        }}
        className="w-auto"
      >
        <option value="">
          {t('bedrooms')}: {t('anyBedrooms')}
        </option>
        {BEDROOM_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option === '4+'
              ? t('plusBedrooms', { count: 4 })
              : tc('beds', { count: Number(option) })}
          </option>
        ))}
      </NativeSelect>

      <NativeSelect
        aria-label={t('budget')}
        value={filters.maxPrice ?? ''}
        onChange={(event) => set({ maxPrice: toNumber(event.target.value) })}
        className="w-auto"
      >
        <option value="">{t('anyBudget')}</option>
        {[...new Set([...BUDGETS, ...(filters.maxPrice ? [filters.maxPrice] : [])])]
          .sort((a, b) => a - b)
          .map((budget) => (
            <option key={budget} value={budget}>
              {t('upTo', { price: formatAed(budget, locale, { compact: true }) })}
            </option>
          ))}
      </NativeSelect>

      <ToggleChip
        pressed={filters.furnished === true}
        onPressedChange={(on) => set({ furnished: on || undefined })}
      >
        {t('furnished')}
      </ToggleChip>
      <ToggleChip
        pressed={filters.petsAllowed === true}
        onPressedChange={(on) => set({ petsAllowed: on || undefined })}
      >
        {t('pets')}
      </ToggleChip>
      <ToggleChip
        pressed={filters.nearMetro === true}
        onPressedChange={(on) => set({ nearMetro: on || undefined })}
      >
        {t('nearMetro')}
      </ToggleChip>

      <NativeSelect
        aria-label={t('sort')}
        value={filters.sort ?? 'newest'}
        onChange={(event) =>
          set({
            sort:
              event.target.value === 'newest'
                ? undefined
                : (event.target.value as ListingFilters['sort']),
          })
        }
        className="w-auto md:ms-auto"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {t(`sortOptions.${option}`)}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}
