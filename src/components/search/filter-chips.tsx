'use client';

import { SparklesIcon, WandSparklesIcon, XIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import type { FallbackReason, ListingFilters } from '@/lib/api/types';
import { areaName } from '@/lib/constants';
import { formatAed } from '@/lib/format';
import { FILTER_KEYS, type FilterKey } from '@/lib/search-params';

export function useFilterLabel() {
  const t = useTranslations('search');
  const tl = useTranslations('listing');
  const tc = useTranslations('common');
  const locale = useLocale();

  return (key: FilterKey, filters: ListingFilters): string | null => {
    const value = filters[key];
    if (value === undefined) return null;
    switch (key) {
      case 'area':
        return areaName(String(value), locale);
      case 'type':
        return tl(`types.${filters.type!}`);
      case 'bedrooms':
        return tc('beds', { count: Number(value) });
      case 'minBedrooms':
        return t('chip.minBedrooms', { count: Number(value) });
      case 'minPrice':
        return t('from', { price: formatAed(Number(value), locale, { compact: true }) });
      case 'maxPrice':
        return t('upTo', { price: formatAed(Number(value), locale, { compact: true }) });
      case 'furnished':
        return value ? t('furnished') : t('chip.notFurnished');
      case 'petsAllowed':
        return value ? t('pets') : t('chip.noPets');
      case 'nearMetro':
        return value ? t('nearMetro') : null;
      case 'sort':
        return t(`sortOptions.${filters.sort!}`);
    }
  };
}

/** Removable chips for the active filters, plus where they came from for AI searches. */
export function FilterChips({
  filters,
  source,
  fallbackReason,
  onRemove,
  onClear,
}: {
  filters: ListingFilters;
  source?: 'ai' | 'rules';
  fallbackReason?: FallbackReason;
  onRemove: (key: FilterKey) => void;
  onClear: () => void;
}) {
  const t = useTranslations('search');
  const tc = useTranslations('common');
  const label = useFilterLabel();
  const chips = FILTER_KEYS.map((key) => ({ key, text: label(key, filters) })).filter(
    (chip): chip is { key: FilterKey; text: string } => chip.text !== null,
  );

  if (!source && chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {source === 'ai' && (
        <Badge variant="default" className="gap-1.5 py-1">
          <SparklesIcon />
          {t('aiBadge')}
        </Badge>
      )}
      {source === 'rules' && (
        <Tooltip content={t(`rulesHint.${fallbackReason ?? 'error'}`)}>
          <Badge variant="warning" className="cursor-help gap-1.5 py-1" tabIndex={0}>
            <WandSparklesIcon />
            {t('rulesBadge')}
          </Badge>
        </Tooltip>
      )}
      {source && chips.length === 0 && (
        <span className="text-sm text-muted-foreground">{t('nothingUnderstood')}</span>
      )}
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex h-8 items-center gap-1 rounded-full border border-accent/50 bg-sand/50 ps-3 pe-1 text-sm"
        >
          {chip.text}
          <button
            type="button"
            onClick={() => onRemove(chip.key)}
            aria-label={t('removeFilter', { label: chip.text })}
            className="grid size-6 cursor-pointer place-items-center rounded-full hover:bg-card"
          >
            <XIcon className="size-3.5" />
          </button>
        </span>
      ))}
      {chips.length > 1 && (
        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer px-2 text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          {tc('clearAll')}
        </button>
      )}
    </div>
  );
}
