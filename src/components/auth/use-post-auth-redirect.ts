'use client';

import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/navigation';
import type { Role } from '@/lib/api/types';

const HOME_BY_ROLE: Record<Role, string> = { tenant: '/search', agent: '/agent', admin: '/admin' };

/** After sign-in: back to `?next=` if it is a local path, otherwise the role's home. */
export function usePostAuthRedirect() {
  const router = useRouter();
  const next = useSearchParams().get('next');
  return (role: Role) => {
    const safe = next && next.startsWith('/') && !next.startsWith('//') ? next : HOME_BY_ROLE[role];
    router.replace(safe);
  };
}
