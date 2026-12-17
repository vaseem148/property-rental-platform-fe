import { MapPinIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Link } from '@/i18n/navigation';
import type { ListingCard as Listing } from '@/lib/api/types';
import { areaName, NEAR_METRO_MAX_METRES } from '@/lib/constants';
import { formatAed, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { FavouriteButton } from './favourite-button';
import { ListingImage } from './listing-image';
import { ListingSpecs } from './listing-meta';

export function ListingCard({
  listing,
  priority = false,
  highlighted = false,
  className,
}: {
  listing: Listing;
  priority?: boolean;
  highlighted?: boolean;
  className?: string;
}) {
  const t = useTranslations('listing');
  const locale = useLocale();
  const title = locale === 'ar' ? listing.titleAr : listing.titleEn;
  const nearMetro =
    listing.metroDistanceM !== null && listing.metroDistanceM <= NEAR_METRO_MAX_METRES;

  return (
    <article className={cn('group relative grid gap-3', className)}>
      <div
        className={cn(
          'relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary ring-offset-2 ring-offset-background transition-shadow',
          highlighted && 'ring-2 ring-accent',
        )}
      >
        <ListingImage
          src={listing.images[0]}
          alt={title}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="outline" className="border-transparent bg-card/90 backdrop-blur">
            {t(`types.${listing.type}`)}
          </Badge>
          {listing.furnished && (
            <Badge variant="outline" className="border-transparent bg-card/90 backdrop-blur">
              {t('furnished')}
            </Badge>
          )}
          {nearMetro && (
            <Badge variant="outline" className="border-transparent bg-card/90 backdrop-blur">
              {t('metroBadge', { distance: formatNumber(listing.metroDistanceM!, locale) })}
            </Badge>
          )}
        </div>
        <FavouriteButton listingId={listing.id} className="absolute end-3 top-3" />
      </div>

      <div className="grid gap-1.5">
        <p className="flex items-baseline gap-1.5">
          <span className="text-lg font-semibold tabular-nums">
            {formatAed(listing.annualRent, locale)}
          </span>
          <span className="text-sm text-muted-foreground">
            {t('cheques', { count: listing.cheques })}
          </span>
        </p>
        <h3 className="line-clamp-1 font-medium">
          <Link
            href={`/listings/${listing.id}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {title}
          </Link>
        </h3>
        <p className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <MapPinIcon className="size-3.5" />
          {areaName(listing.area, locale)}
        </p>
        <ListingSpecs listing={listing} />
      </div>
    </article>
  );
}
