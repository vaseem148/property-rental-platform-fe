'use client';

import { BookmarkPlusIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { ApiError } from '@/lib/api/client';
import type { ListingFilters } from '@/lib/api/types';
import { useAuth } from '@/lib/auth/auth-provider';
import { useCreateSavedSearch } from '@/lib/queries/saved-searches';

export function SaveSearchButton({
  filters,
  suggestedName,
}: {
  filters: ListingFilters;
  suggestedName: string;
}) {
  const t = useTranslations('search');
  const tc = useTranslations('common');
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const save = useCreateSavedSearch();

  if (user?.role !== 'tenant') return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate(
      { name: name.trim() || suggestedName, filters },
      {
        onSuccess: () => {
          toast.success(t('saved'));
          setOpen(false);
        },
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
        if (next) setName(suggestedName);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <BookmarkPlusIcon />
          {t('saveSearch')}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={tc('close')}>
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{t('saveSearchTitle')}</DialogTitle>
          </DialogHeader>
          <Field label={t('saveSearchName')} htmlFor="saved-search-name">
            <Input
              id="saved-search-name"
              value={name}
              maxLength={80}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? tc('saving') : tc('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
