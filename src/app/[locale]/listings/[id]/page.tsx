import { CheckIcon, EyeIcon, MapPinIcon, XIcon } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { cache } from 'react';
import { AgentCard } from '@/components/listings/agent-card';
import { AmenityList } from '@/components/listings/amenity-list';
import { FavouriteButton } from '@/components/listings/favourite-button';
import { Gallery } from '@/components/listings/gallery';
import { ListingCard } from '@/components/listings/listing-card';
import { MetroLine } from '@/components/listings/listing-meta';
import { RentBreakdown } from '@/components/listings/rent-breakdown';
import { LocationMap } from '@/components/map';
import { Badge } from '@/components/ui/badge';
import { resolveLocale } from '@/i18n/params';
import type { ListingCard as Listing, ListingDetail } from '@/lib/api/types';
import { serverFetch, serverFetchOr } from '@/lib/api/server';
import { areaName } from '@/lib/constants';
import { formatNumber } from '@/lib/format';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// One API call per request even though both metadata and the page need it (it also counts the view).
const getListing = cache((id: string) =>
  UUID.test(id)
    ? serverFetch<ListingDetail>(`/listings/${id}`, { cache: 'no-store' })
    : Promise.resolve(null),
);

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/listings/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const locale = await resolveLocale(params);
  const listing = await getListing(id);
  if (!listing) return {};
  const title = locale === 'ar' ? listing.titleAr : listing.titleEn;
  const description = (locale === 'ar' ? listing.descriptionAr : listing.descriptionEn).slice(
    0,
    160,
  );
  return {
    title,
    description,
    openGraph: { title, description, images: listing.images.slice(0, 1) },
    alternates: { languages: { en: `/en/listings/${id}`, ar: `/ar/listings/${id}` } },
  };
}

export default async function ListingPage({ params }: PageProps<'/[locale]/listings/[id]'>) {
  const { id } = await params;
  const locale = await resolveLocale(params);
  const listing = await getListing(id);
  if (!listing) notFound();

  const t = await getTranslations('listing');
  const tc = await getTranslations('common');
  const similar = await serverFetchOr<Listing[]>(`/listings/${id}/similar`, [], {
    next: { revalidate: 300 },
  });
  const title = locale === 'ar' ? listing.titleAr : listing.titleEn;
  const description = locale === 'ar' ? listing.descriptionAr : listing.descriptionEn;

  const facts = [
    { label: t('facts.type'), value: t(`types.${listing.type}`) },
    { label: t('facts.bedrooms'), value: tc('beds', { count: listing.bedrooms }) },
    { label: t('facts.bathrooms'), value: tc('baths', { count: listing.bathrooms }) },
    {
      label: t('facts.size'),
      value: tc('sqft', { value: formatNumber(listing.sizeSqft, locale) }),
    },
  ];

  return (
    <div className="container-page py-6 md:py-10">
      <Gallery images={listing.images} title={title} />

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid content-start gap-10">
          <header className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {listing.status !== 'active' && (
                <Badge variant="warning">{t(`status.${listing.status}`)}</Badge>
              )}
              <Badge variant="secondary">{t(`types.${listing.type}`)}</Badge>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <EyeIcon className="size-3.5" />
                {t('views', { count: listing.viewCount })}
              </span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl">
                {title}
              </h1>
              <FavouriteButton listingId={listing.id} className="shrink-0 border" />
            </div>
            <p className="inline-flex items-center gap-1.5 text-muted-foreground">
              <MapPinIcon className="size-4" />
              {areaName(listing.area, locale)}
            </p>
            <MetroLine station={listing.metroStation} distance={listing.metroDistanceM} />
          </header>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="bg-card p-4">
                <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                <dd className="mt-1 font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap gap-2">
            <Flag on={listing.furnished} onLabel={t('furnished')} offLabel={t('unfurnished')} />
            <Flag on={listing.petsAllowed} onLabel={t('petsAllowed')} offLabel={t('noPets')} />
          </div>

          <section className="grid gap-3">
            <h2 className="font-display text-2xl font-semibold">{t('about')}</h2>
            <p className="leading-relaxed whitespace-pre-line text-foreground/85">{description}</p>
          </section>

          {listing.amenities.length > 0 && (
            <section className="grid gap-4">
              <h2 className="font-display text-2xl font-semibold">{t('amenities')}</h2>
              <AmenityList amenities={listing.amenities} />
            </section>
          )}

          <section className="grid gap-4">
            <h2 className="font-display text-2xl font-semibold">{t('location')}</h2>
            <div className="h-80 overflow-hidden rounded-2xl border">
              <LocationMap lat={listing.lat} lng={listing.lng} />
            </div>
          </section>
        </div>

        <aside className="grid content-start gap-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <RentBreakdown annualRent={listing.annualRent} cheques={listing.cheques} />
          </div>
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <AgentCard
              agent={listing.agent}
              listingId={listing.id}
              available={listing.status === 'active'}
            />
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-20 grid gap-6">
          <h2 className="font-display text-2xl font-semibold">{t('similar')}</h2>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {similar.slice(0, 4).map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Flag({ on, onLabel, offLabel }: { on: boolean; onLabel: string; offLabel: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-sm">
      {on ? (
        <CheckIcon className="size-4 text-success" />
      ) : (
        <XIcon className="size-4 text-muted-foreground" />
      )}
      {on ? onLabel : offLabel}
    </span>
  );
}
