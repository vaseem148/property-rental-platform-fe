'use client';

import { CalendarClockIcon, ChevronDownIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { dubaiDateTime, dubaiToday } from '@/components/listings/contact-dialogs';
import { ListingImage } from '@/components/listings/listing-image';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import type { Viewing, ViewingAction } from '@/lib/api/types';
import { areaName } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { useViewingAction } from '@/lib/queries/viewings';
import { ViewingStatusBadge } from './viewing-status-badge';

const ACTION_VARIANT: Record<ViewingAction, 'default' | 'outline' | 'ghost'> = {
  approve: 'default',
  accept: 'default',
  propose: 'outline',
  decline: 'ghost',
  cancel: 'ghost',
};

export function ViewingCard({
  viewing,
  perspective,
}: {
  viewing: Viewing;
  perspective: 'tenant' | 'agent';
}) {
  const t = useTranslations('viewing');
  const tc = useTranslations('common');
  const locale = useLocale();
  const act = useViewingAction();
  const [proposing, setProposing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const run = (action: ViewingAction, extra: { scheduledAt?: string; note?: string } = {}) =>
    act.mutate(
      { id: viewing.id, action, ...extra },
      {
        onSuccess: () => {
          toast.success(t('updated'));
          setProposing(false);
        },
        onError: (error) =>
          toast.error(error instanceof ApiError ? error.message : tc('errorTitle')),
      },
    );

  const title = locale === 'ar' ? viewing.listing.titleAr : viewing.listing.titleEn;
  const counterpart = perspective === 'tenant' ? viewing.agent.name : viewing.tenant.name;

  return (
    <article className="grid gap-4 rounded-2xl border bg-card p-4 sm:grid-cols-[140px_minmax(0,1fr)] sm:p-5">
      <Link
        href={`/listings/${viewing.listing.id}`}
        className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary sm:aspect-square"
      >
        <ListingImage
          src={viewing.listing.image}
          alt={title}
          fill
          sizes="140px"
          className="object-cover"
        />
      </Link>
      <div className="grid content-start gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/listings/${viewing.listing.id}`}
              className="line-clamp-1 font-semibold hover:underline"
            >
              {title}
            </Link>
            <p className="text-sm text-muted-foreground">
              {areaName(viewing.listing.area, locale)} · {t('with', { name: counterpart })}
            </p>
          </div>
          <ViewingStatusBadge status={viewing.status} />
        </div>

        <p className="inline-flex items-center gap-2 text-sm font-medium">
          <CalendarClockIcon className="size-4 text-gold" />
          {formatDateTime(viewing.scheduledAt, locale)}
        </p>
        {viewing.proposedAt && (
          <p className="rounded-lg bg-accent/15 px-3 py-2 text-sm">
            {t('proposed', { date: formatDateTime(viewing.proposedAt, locale) })}
          </p>
        )}
        {viewing.note && <p className="text-sm text-muted-foreground">“{viewing.note}”</p>}

        {viewing.actions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {viewing.actions.map((action) => (
              <Button
                key={action}
                size="sm"
                variant={ACTION_VARIANT[action]}
                disabled={act.isPending}
                onClick={() => (action === 'propose' ? setProposing(true) : run(action))}
              >
                {t(`actions.${action}`)}
              </Button>
            ))}
          </div>
        )}

        {viewing.events.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setShowHistory((open) => !open)}
              aria-expanded={showHistory}
              className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              {t('history')}
              <ChevronDownIcon className={showHistory ? 'size-3.5 rotate-180' : 'size-3.5'} />
            </button>
            {showHistory && (
              <ol className="mt-2 grid gap-2 border-s ps-4">
                {viewing.events.map((event) => (
                  <li key={event.id} className="text-xs">
                    <span className="font-medium">{t(`status.${event.status}`)}</span>{' '}
                    <span className="text-muted-foreground">
                      {t('by', { name: event.actorName })} ·{' '}
                      {formatDateTime(event.createdAt, locale)}
                    </span>
                    {event.note && <p className="text-muted-foreground">“{event.note}”</p>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </div>

      <ProposeDialog
        open={proposing}
        onOpenChange={setProposing}
        pending={act.isPending}
        onSubmit={(scheduledAt, note) => run('propose', { scheduledAt, note })}
      />
    </article>
  );
}

function ProposeDialog({
  open,
  onOpenChange,
  pending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  onSubmit: (scheduledAt: string, note?: string) => void;
}) {
  const t = useTranslations('viewing');
  const tc = useTranslations('common');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [note, setNote] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(dubaiDateTime(date, time), note.trim() || undefined);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={tc('close')}>
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{t('proposeTitle')}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('date')} htmlFor="propose-date">
              <Input
                id="propose-date"
                type="date"
                required
                min={dubaiToday()}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </Field>
            <Field label={t('time')} htmlFor="propose-time">
              <Input
                id="propose-time"
                type="time"
                required
                step={1800}
                value={time}
                onChange={(event) => setTime(event.target.value)}
              />
            </Field>
          </div>
          <Field label={t('note')} htmlFor="propose-note">
            <Textarea
              id="propose-note"
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={pending || !date}>
              {t('proposeSubmit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
