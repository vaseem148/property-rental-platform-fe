'use client';

import { CalendarPlusIcon, MessageCircleIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input, NativeSelect, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { useRouter } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import { useStartConversation } from '@/lib/queries/chat';
import { useRequestViewing } from '@/lib/queries/viewings';

const TIME_SLOTS = Array.from({ length: 23 }, (_, index) => {
  const minutes = 9 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});

/** Today's date in Dubai as YYYY-MM-DD (for the date input's minimum). */
export const dubaiToday = (now = new Date()) =>
  new Date(now.getTime() + 4 * 3600_000).toISOString().slice(0, 10);

/** A wall-clock time in Dubai (UTC+4, no DST) as an ISO instant. */
export const dubaiDateTime = (date: string, time: string) =>
  new Date(`${date}T${time}:00+04:00`).toISOString();

export function BookViewingDialog({ listingId }: { listingId: string }) {
  const t = useTranslations('viewing');
  const tl = useTranslations('listing');
  const tc = useTranslations('common');
  const router = useRouter();
  const request = useRequestViewing();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('17:00');
  const [note, setNote] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    request.mutate(
      { listingId, scheduledAt: dubaiDateTime(date, time), note: note.trim() || undefined },
      {
        onSuccess: () => {
          setOpen(false);
          toast.success(t('requested'), {
            action: { label: t('viewRequests'), onClick: () => router.push('/account/viewings') },
          });
        },
        onError: (error) =>
          toast.error(error instanceof ApiError ? error.message : tc('errorTitle')),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="w-full">
          <CalendarPlusIcon />
          {tl('bookViewing')}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={tc('close')}>
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{t('dialogTitle')}</DialogTitle>
            <DialogDescription>{t('dialogBody')}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('date')} htmlFor="viewing-date">
              <Input
                id="viewing-date"
                type="date"
                required
                min={dubaiToday()}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </Field>
            <Field label={t('time')} htmlFor="viewing-time">
              <NativeSelect
                id="viewing-time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          </div>
          <Field label={t('note')} htmlFor="viewing-note">
            <Textarea
              id="viewing-note"
              maxLength={500}
              placeholder={t('notePlaceholder')}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={request.isPending || !date}>
              {request.isPending ? tc('saving') : t('submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function MessageAgentDialog({
  listingId,
  agentName,
}: {
  listingId: string;
  agentName: string;
}) {
  const t = useTranslations('chat');
  const tl = useTranslations('listing');
  const tc = useTranslations('common');
  const router = useRouter();
  const start = useStartConversation();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    start.mutate(
      { listingId, message: message.trim() || undefined },
      {
        onSuccess: (conversation) =>
          router.push({ pathname: '/messages', query: { c: conversation.id } }),
        onError: (error) =>
          toast.error(error instanceof ApiError ? error.message : tc('errorTitle')),
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setMessage(t('defaultMessage'));
      }}
    >
      <DialogTrigger asChild>
        <Button size="lg" variant="outline" className="w-full">
          <MessageCircleIcon />
          {tl('messageAgent')}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={tc('close')}>
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{t('dialogTitle', { name: agentName })}</DialogTitle>
            <DialogDescription>{t('dialogBody')}</DialogDescription>
          </DialogHeader>
          <Textarea
            aria-label={t('placeholder')}
            required
            maxLength={2000}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <DialogFooter>
            <Button type="submit" disabled={start.isPending}>
              {t('openConversation')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
