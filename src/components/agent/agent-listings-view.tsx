'use client';

import {
  EyeIcon,
  HomeIcon,
  MessageCircleIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { ListingImage } from '@/components/listings/listing-image';
import { CardGridSkeleton, EmptyState, ErrorState, PageHeader } from '@/components/states/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import type { AgentListing } from '@/lib/api/types';
import { areaName } from '@/lib/constants';
import { formatAed, formatNumber } from '@/lib/format';
import { useAgentListings, useDeleteListing, useSetListingStatus } from '@/lib/queries/agent';

export function AgentListingsView() {
  const t = useTranslations('agent');
  const tc = useTranslations('common');
  const { data, isPending, isError, refetch } = useAgentListings();
  const [deleting, setDeleting] = useState<AgentListing | null>(null);
  const remove = useDeleteListing();

  return (
    <>
      <PageHeader
        title={t('listingsTitle')}
        subtitle={t('listingsSubtitle')}
        action={
          <Button asChild>
            <Link href="/agent/listings/new">
              <PlusIcon />
              {t('newListing')}
            </Link>
          </Button>
        }
      />
      {isPending ? (
        <CardGridSkeleton count={3} className="lg:grid-cols-1" />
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
        <EmptyState icon={HomeIcon} title={t('noListings')} body={t('noListingsBody')} />
      ) : (
        <ul className="grid gap-3">
          {data.map((listing) => (
            <AgentListingRow
              key={listing.id}
              listing={listing}
              onDelete={() => setDeleting(listing)}
            />
          ))}
        </ul>
      )}

      <Dialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent closeLabel={tc('close')}>
          <DialogHeader>
            <DialogTitle>{t('deleteTitle')}</DialogTitle>
            <DialogDescription>{t('deleteBody')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              {tc('cancel')}
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() =>
                deleting &&
                remove.mutate(deleting.id, {
                  onSuccess: () => {
                    toast.success(t('deleted'));
                    setDeleting(null);
                  },
                })
              }
            >
              {tc('delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AgentListingRow({ listing, onDelete }: { listing: AgentListing; onDelete: () => void }) {
  const t = useTranslations('agent');
  const tl = useTranslations('listing');
  const tc = useTranslations('common');
  const locale = useLocale();
  const setStatus = useSetListingStatus();
  const title = locale === 'ar' ? listing.titleAr : listing.titleEn;

  const toggleStatus = () =>
    setStatus.mutate(
      { id: listing.id, status: listing.status === 'active' ? 'rented' : 'active' },
      {
        onSuccess: () => toast.success(t('statusUpdated')),
        onError: (error) =>
          toast.error(error instanceof ApiError ? error.message : tc('errorTitle')),
      },
    );

  return (
    <li className="grid gap-4 rounded-2xl border bg-card p-4 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:items-center">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary">
        <ListingImage
          src={listing.images[0]}
          alt={title}
          fill
          sizes="120px"
          className="object-cover"
        />
      </div>
      <div className="grid min-w-0 gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge listing={listing} />
          <span className="text-xs text-muted-foreground">{areaName(listing.area, locale)}</span>
        </div>
        <Link
          href={
            listing.status === 'draft'
              ? `/agent/listings/${listing.id}/edit`
              : `/listings/${listing.id}`
          }
          className="truncate font-semibold hover:underline"
        >
          {title}
        </Link>
        <p className="text-sm">
          <span className="font-medium tabular-nums">{formatAed(listing.annualRent, locale)}</span>{' '}
          <span className="text-muted-foreground">
            · {tl('cheques', { count: listing.cheques })}
          </span>
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <EyeIcon className="size-3.5" />
            {formatNumber(listing.viewCount, locale)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircleIcon className="size-3.5" />
            {t('leadsCount', { count: listing.leads })}
          </span>
          <span>{t('viewingsCount', { count: listing.viewings })}</span>
        </p>
        {listing.status === 'draft' && listing.reviewNote && !listing.submittedAt && (
          <p className="rounded-lg bg-destructive/8 px-3 py-2 text-xs text-destructive">
            {t('rejectedNote', { note: listing.reviewNote })}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2 sm:flex-col sm:items-stretch">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/agent/listings/${listing.id}/edit`}>
            <PencilIcon />
            {tc('edit')}
          </Link>
        </Button>
        {listing.publishedAt && listing.status !== 'draft' && (
          <Button
            variant="secondary"
            size="sm"
            disabled={setStatus.isPending}
            onClick={toggleStatus}
          >
            {listing.status === 'active' ? t('markRented') : t('markActive')}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onDelete}
          className="text-destructive hover:text-destructive"
        >
          <Trash2Icon />
          {tc('delete')}
        </Button>
      </div>
    </li>
  );
}

function StatusBadge({ listing }: { listing: AgentListing }) {
  const t = useTranslations('agent');
  const tl = useTranslations('listing');
  if (listing.status === 'active') return <Badge variant="success">{tl('status.active')}</Badge>;
  if (listing.status === 'rented') return <Badge variant="secondary">{tl('status.rented')}</Badge>;
  if (listing.submittedAt) return <Badge variant="warning">{t('pendingReview')}</Badge>;
  if (listing.reviewNote) return <Badge variant="destructive">{t('rejected')}</Badge>;
  return <Badge variant="outline">{t('notSubmitted')}</Badge>;
}
