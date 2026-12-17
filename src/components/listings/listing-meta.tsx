import { BathIcon, BedDoubleIcon, RulerIcon, TrainFrontIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { ListingCard } from '@/lib/api/types';
import { stationName } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

export function ListingSpecs({
  listing,
  className,
}: {
  listing: Pick<ListingCard, 'bedrooms' | 'bathrooms' | 'sizeSqft'>;
  className?: string;
}) {
  const t = useTranslations('common');
  const locale = useLocale();
  return (
    <ul
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground',
        className,
      )}
    >
      <li className="inline-flex items-center gap-1.5">
        <BedDoubleIcon className="size-4" />
        {t('beds', { count: listing.bedrooms })}
      </li>
      <li className="inline-flex items-center gap-1.5">
        <BathIcon className="size-4" />
        {t('baths', { count: listing.bathrooms })}
      </li>
      <li className="inline-flex items-center gap-1.5">
        <RulerIcon className="size-4" />
        {t('sqft', { value: formatNumber(listing.sizeSqft, locale) })}
      </li>
    </ul>
  );
}

export function MetroLine({
  station,
  distance,
  className,
}: {
  station: string | null;
  distance: number | null;
  className?: string;
}) {
  const t = useTranslations('listing');
  const locale = useLocale();
  if (!station || distance === null) return null;
  return (
    <p className={cn('inline-flex items-center gap-1.5 text-sm text-muted-foreground', className)}>
      <TrainFrontIcon className="size-4 shrink-0 text-gold" />
      {t('metro', {
        distance: formatNumber(distance, locale),
        station: stationName(station, locale),
      })}
    </p>
  );
}
