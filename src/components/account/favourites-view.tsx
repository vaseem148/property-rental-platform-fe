'use client';

import { HeartIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ListingCard } from '@/components/listings/listing-card';
import { CardGridSkeleton, EmptyState, ErrorState, PageHeader } from '@/components/states/states';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { useFavourites } from '@/lib/queries/favourites';

export function FavouritesView() {
  const t = useTranslations('account');
  const tc = useTranslations('common');
  const nav = useTranslations('nav');
  const { data, isPending, isError, refetch } = useFavourites();

  return (
    <>
      <PageHeader title={t('favouritesTitle')} />
      {isPending ? (
        <CardGridSkeleton count={3} />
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
        <EmptyState
          icon={HeartIcon}
          title={t('favouritesEmpty')}
          body={t('favouritesEmptyBody')}
          action={
            <Button asChild>
              <Link href="/search">{nav('search')}</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </>
  );
}
