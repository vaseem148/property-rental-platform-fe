import type { ListingFilters } from '../api/types';

/** One place for query keys so invalidation stays consistent. */
export const keys = {
  listings: (filters: ListingFilters, page: number) => ['listings', filters, page] as const,
  aiSearch: (query: string, page: number) => ['ai-search', query, page] as const,
  listing: (id: string) => ['listing', id] as const,
  similar: (id: string) => ['listing', id, 'similar'] as const,
  favouriteIds: ['favourites', 'ids'] as const,
  favourites: ['favourites', 'list'] as const,
  savedSearches: ['saved-searches'] as const,
  viewings: ['viewings'] as const,
  conversations: ['conversations'] as const,
  messages: (conversationId: string) => ['messages', conversationId] as const,
  unreadCount: ['unread-count'] as const,
  agentListings: ['agent', 'listings'] as const,
  agentListing: (id: string) => ['agent', 'listings', id] as const,
  analytics: (days: number) => ['agent', 'analytics', days] as const,
  adminStats: ['admin', 'stats'] as const,
  adminListings: (status: string, page: number) => ['admin', 'listings', status, page] as const,
  adminUsers: (role: string, q: string, page: number) => ['admin', 'users', role, q, page] as const,
};
