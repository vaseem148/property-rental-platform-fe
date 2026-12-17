'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link } from '@/i18n/navigation';
import type { ListingCard } from '@/lib/api/types';
import { DUBAI_CENTER } from '@/lib/constants';
import { formatAed, formatCompactPrice } from '@/lib/format';

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function pin(label: string, active: boolean) {
  return L.divIcon({
    className: active ? 'price-pin is-active' : 'price-pin',
    html: `<span>${label}</span>`,
    iconSize: [0, 0],
  });
}

function FitToListings({ listings }: { listings: ListingCard[] }) {
  const map = useMap();
  const key = listings.map((listing) => listing.id).join();
  useEffect(() => {
    if (listings.length === 0) return;
    const bounds = L.latLngBounds(listings.map((listing) => [listing.lat, listing.lng]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
    // Only refit when the set of listings changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

export default function ListingsMap({
  listings,
  activeId,
  onSelect,
}: {
  listings: ListingCard[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const locale = useLocale();
  const t = useTranslations('common');
  const ts = useTranslations('search');
  const icons = useMemo(
    () =>
      new Map(
        listings.map((listing) => [
          listing.id,
          {
            idle: pin(formatCompactPrice(listing.annualRent, locale), false),
            active: pin(formatCompactPrice(listing.annualRent, locale), true),
          },
        ]),
      ),
    [listings, locale],
  );

  return (
    <MapContainer
      center={[DUBAI_CENTER.lat, DUBAI_CENTER.lng]}
      zoom={11}
      scrollWheelZoom
      className="size-full"
      attributionControl
    >
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <FitToListings listings={listings} />
      {listings.map((listing) => {
        const icon = icons.get(listing.id);
        return (
          <Marker
            key={listing.id}
            position={[listing.lat, listing.lng]}
            icon={activeId === listing.id ? icon?.active : icon?.idle}
            zIndexOffset={activeId === listing.id ? 1000 : 0}
            eventHandlers={{ click: () => onSelect?.(listing.id) }}
          >
            <Popup>
              <div className="grid gap-1 text-start" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
                <strong className="text-sm">{formatAed(listing.annualRent, locale)}</strong>
                <span className="text-xs">
                  {locale === 'ar' ? listing.titleAr : listing.titleEn}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t('beds', { count: listing.bedrooms })}
                </span>
                <Link href={`/listings/${listing.id}`} className="text-xs font-medium underline">
                  {ts('viewHome')}
                </Link>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
