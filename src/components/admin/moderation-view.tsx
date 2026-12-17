'use client';

import { CheckIcon, ClipboardCheckIcon, MessageSquareWarningIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { ListingImage } from '@/components/listings/listing-image';
import { ListingSpecs } from '@/components/listings/listing-meta';
import { Pagination } from '@/components/search/pagination';
import { CardGridSkeleton, EmptyState, ErrorState, PageHeader } from '@/components/states/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import type { AdminListing } from '@/lib/api/types';
import { areaName } from '@/lib/constants';
import { formatAed, formatDate } from '@/lib/format';
import { type ModerationFilter, useAdminListings, useModerateListing } from '@/lib/queries/admin';

const FILTERS: ModerationFilter[] = ['pending', 'active', 'rented', 'draft', 'all'];

export function ModerationView() {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const [filter, setFilter] = useState<ModerationFilter>('pending');
  const [page, setPage] = useState(1);
  const [rejecting, setRejecting] = useState<AdminListing | null>(null);
  const { data, isPending, isError, refetch } = useAdminListings(filter, page);

  return (
    <>
      <PageHeader title={t('moderationTitle')} subtitle={t('moderationSubtitle')} />
      <Segmented
        label={t('moderationTitle')}
        value={filter}
        onChange={(next) => {
          setFilter(next);
          setPage(1);
        }}
        options={FILTERS.map((value) => ({ value, label: t(`tabs.${value}`) }))}
        className="mb-6 max-w-full overflow-x-auto"
      />
      {isPending ? (
        <CardGridSkeleton count={2} className="lg:grid-cols-1" />
      ) : isError ? (
        <ErrorState
          title={tc('errorTitle')}
          action={
            <Button variant="outline" onClick={() => void refetch()}>
              {tc('retry')}
            </Button>
          }
        />
      ) : data.items.length === 0 ? (
        <EmptyState icon={ClipboardCheckIcon} title={t('queueEmpty')} body={t('queueEmptyBody')} />
      ) : (
        <div className="grid gap-6">
          <ul className="grid gap-4">
            {data.items.map((listing) => (
              <ModerationRow
                key={listing.id}
                listing={listing}
                onReject={() => setRejecting(listing)}
              />
            ))}
          </ul>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </div>
      )}
      <RejectDialog listing={rejecting} onClose={() => setRejecting(null)} />
    </>
  );
}

function ModerationRow({ listing, onReject }: { listing: AdminListing; onReject: () => void }) {
  const t = useTranslations('admin');
  const tl = useTranslations('listing');
  const tc = useTranslations('common');
  const locale = useLocale();
  const moderate = useModerateListing();
  const pending = listing.status === 'draft' && listing.submittedAt !== null;

  return (
    <li className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-[180px_minmax(0,1fr)_auto] md:items-start">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary">
        <ListingImage
          src={listing.images[0]}
          alt={listing.titleEn}
          fill
          sizes="180px"
          className="object-cover"
        />
      </div>
      <div className="grid min-w-0 gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={pending ? 'warning' : listing.status === 'active' ? 'success' : 'secondary'}
          >
            {pending ? t('tabs.pending') : tl(`status.${listing.status}`)}
          </Badge>
          {listing.submittedAt && (
            <span className="text-xs text-muted-foreground">
              {t('submitted', { date: formatDate(listing.submittedAt, locale) })}
            </span>
          )}
        </div>
        <p className="font-semibold">{listing.titleEn}</p>
        <p className="text-sm text-muted-foreground" dir="rtl" lang="ar">
          {listing.titleAr}
        </p>
        <p className="text-sm">
          <span className="font-medium">{formatAed(listing.annualRent, locale)}</span> ·{' '}
          {areaName(listing.area, locale)} · {listing.agent.name}
          {listing.agent.agencyName && (
            <span className="text-muted-foreground"> ({listing.agent.agencyName})</span>
          )}
        </p>
        <ListingSpecs listing={listing} />
        {listing.reviewNote && (
          <p className="inline-flex items-start gap-1.5 text-xs text-muted-foreground">
            <MessageSquareWarningIcon className="mt-0.5 size-3.5 shrink-0" />
            {listing.reviewNote}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2 md:flex-col">
        {listing.status !== 'active' && listing.status !== 'rented' && (
          <Button
            size="sm"
            disabled={moderate.isPending}
            onClick={() =>
              moderate.mutate(
                { id: listing.id, decision: 'approve' },
                {
                  onSuccess: () => toast.success(t('approved')),
                  onError: (error) =>
                    toast.error(error instanceof ApiError ? error.message : tc('errorTitle')),
                },
              )
            }
          >
            <CheckIcon />
            {t('approve')}
          </Button>
        )}
        {listing.status === 'draft' && (
          <Button size="sm" variant="outline" onClick={onReject}>
            {t('reject')}
          </Button>
        )}
        {listing.status !== 'draft' && (
          <Button size="sm" variant="ghost" asChild>
            <Link href={`/listings/${listing.id}`}>{t('viewListing')}</Link>
          </Button>
        )}
      </div>
    </li>
  );
}

function RejectDialog({ listing, onClose }: { listing: AdminListing | null; onClose: () => void }) {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const moderate = useModerateListing();
  const [reason, setReason] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!listing) return;
    moderate.mutate(
      { id: listing.id, decision: 'reject', reason },
      {
        onSuccess: () => {
          toast.success(t('rejectedToast'));
          setReason('');
          onClose();
        },
        onError: (error) =>
          toast.error(error instanceof ApiError ? error.message : tc('errorTitle')),
      },
    );
  };

  return (
    <Dialog open={listing !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={tc('close')}>
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{t('rejectTitle')}</DialogTitle>
          </DialogHeader>
          <Textarea
            aria-label={t('rejectReason')}
            placeholder={t('rejectReason')}
            required
            minLength={5}
            maxLength={500}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <DialogFooter>
            <Button type="submit" disabled={moderate.isPending || reason.trim().length < 5}>
              {t('reject')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
