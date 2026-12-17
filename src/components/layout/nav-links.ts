import type { Role } from '@/lib/api/types';

export type NavKey =
  | 'search'
  | 'favourites'
  | 'viewings'
  | 'savedSearches'
  | 'messages'
  | 'dashboard'
  | 'listings'
  | 'admin'
  | 'moderation'
  | 'users';

export interface NavLink {
  key: NavKey;
  href: string;
}

/** Primary navigation per role (header on desktop, sheet on mobile). */
export function navLinksFor(role: Role | null): NavLink[] {
  switch (role) {
    case 'tenant':
      return [
        { key: 'search', href: '/search' },
        { key: 'favourites', href: '/account/favourites' },
        { key: 'viewings', href: '/account/viewings' },
        { key: 'messages', href: '/messages' },
      ];
    case 'agent':
      return [
        { key: 'dashboard', href: '/agent' },
        { key: 'listings', href: '/agent/listings' },
        { key: 'viewings', href: '/agent/viewings' },
        { key: 'messages', href: '/messages' },
      ];
    case 'admin':
      return [
        { key: 'admin', href: '/admin' },
        { key: 'moderation', href: '/admin/listings' },
        { key: 'users', href: '/admin/users' },
        { key: 'search', href: '/search' },
      ];
    default:
      return [{ key: 'search', href: '/search' }];
  }
}
