'use client';

import { useTranslations } from 'next-intl';
import { ErrorState, PageSpinner } from '@/components/states/states';
import type { ListingDetail, ListingInput } from '@/lib/api/types';
import { useAgentListing } from '@/lib/queries/agent';
import { ListingForm } from './listing-form';

const toInput = (listing: ListingDetail): ListingInput => ({
  titleEn: listing.titleEn,
  titleAr: listing.titleAr,
  descriptionEn: listing.descriptionEn,
  descriptionAr: listing.descriptionAr,
  type: listing.type,
  bedrooms: listing.bedrooms,
  bathrooms: listing.bathrooms,
  sizeSqft: listing.sizeSqft,
  annualRent: listing.annualRent,
  cheques: listing.cheques,
  furnished: listing.furnished,
  petsAllowed: listing.petsAllowed,
  amenities: listing.amenities,
  area: listing.area,
  lat: listing.lat,
  lng: listing.lng,
  metroStation: listing.metroStation,
  metroDistanceM: listing.metroDistanceM,
  images: listing.images,
});

export function EditListingView({ id }: { id: string }) {
  const tc = useTranslations('common');
  const { data, isPending, isError } = useAgentListing(id);
  if (isPending) return <PageSpinner />;
  if (isError) return <ErrorState title={tc('notFoundTitle')} body={tc('notFoundBody')} />;
  return <ListingForm key={data.id} listingId={data.id} initial={toInput(data)} />;
}
