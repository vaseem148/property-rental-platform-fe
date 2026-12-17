'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useDeferredValue, useState } from 'react';
import { toast } from 'sonner';
import { Pagination } from '@/components/search/pagination';
import { ErrorState, PageHeader } from '@/components/states/states';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/lib/api/client';
import type { AdminUser, Role } from '@/lib/api/types';
import { useAuth } from '@/lib/auth/auth-provider';
import { formatDate } from '@/lib/format';
import { useAdminUsers, useUpdateUser } from '@/lib/queries/admin';

const ROLES: Role[] = ['tenant', 'agent', 'admin'];

export function UsersView() {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const [role, setRole] = useState<Role | ''>('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const deferredQuery = useDeferredValue(query.trim());
  const { data, isPending, isError } = useAdminUsers(role, deferredQuery, page);

  return (
    <>
      <PageHeader title={t('usersTitle')} />
      <div className="mb-6 flex flex-wrap gap-3">
        <Input
          type="search"
          aria-label={t('searchUsers')}
          placeholder={t('searchUsers')}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          className="max-w-xs"
        />
        <NativeSelect
          aria-label={t('allRoles')}
          value={role}
          onChange={(event) => {
            setRole(event.target.value as Role | '');
            setPage(1);
          }}
          className="w-auto"
        >
          <option value="">{t('allRoles')}</option>
          {ROLES.map((value) => (
            <option key={value} value={value}>
              {t(`roles.${value}`)}
            </option>
          ))}
        </NativeSelect>
      </div>
      {isError ? (
        <ErrorState title={tc('errorTitle')} body={tc('errorBody')} />
      ) : isPending ? (
        <div className="grid gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6">
          <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
            {data.items.map((user) => (
              <UserRow key={user.id} user={user} />
            ))}
          </ul>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </div>
      )}
    </>
  );
}

function UserRow({ user }: { user: AdminUser }) {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const locale = useLocale();
  const { user: me } = useAuth();
  const update = useUpdateUser();
  const isMe = me?.id === user.id;

  const change = (patch: { role?: Role; isActive?: boolean }) =>
    update.mutate(
      { id: user.id, ...patch },
      {
        onSuccess: () => toast.success(t('userUpdated')),
        onError: (error) =>
          toast.error(error instanceof ApiError ? error.message : tc('errorTitle')),
      },
    );

  return (
    <li className="flex flex-wrap items-center gap-4 px-4 py-3">
      <Avatar name={user.name} />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className="flex flex-wrap items-center gap-2 font-medium">
          {user.name}
          {isMe && <Badge variant="secondary">{t('you')}</Badge>}
          {!user.isActive && <Badge variant="destructive">{t('inactive')}</Badge>}
        </p>
        <p className="truncate text-sm text-muted-foreground" dir="ltr">
          {user.email}
        </p>
        <p className="text-xs text-muted-foreground">
          {t('joined', { date: formatDate(user.createdAt, locale) })}
          {user.role === 'agent' && ` · ${t('listingCount', { count: user.listings })}`}
          {user.agencyName && ` · ${user.agencyName}`}
        </p>
      </div>
      <NativeSelect
        aria-label={t('allRoles')}
        value={user.role}
        disabled={isMe || update.isPending}
        onChange={(event) => change({ role: event.target.value as Role })}
        className="w-auto"
      >
        {ROLES.map((value) => (
          <option key={value} value={value}>
            {t(`roles.${value}`)}
          </option>
        ))}
      </NativeSelect>
      <Button
        variant={user.isActive ? 'outline' : 'default'}
        size="sm"
        disabled={isMe || update.isPending}
        onClick={() => change({ isActive: !user.isActive })}
      >
        {user.isActive ? t('deactivate') : t('activate')}
      </Button>
    </li>
  );
}
