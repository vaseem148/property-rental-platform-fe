'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type { AiSearchResponse, ListingCard, ListingFilters, Paginated } from '../api/types';
import { keys } from './keys';

export const PAGE_SIZE = 12;

export function useListings(filters: ListingFilters, page: number, enabled = true) {
  return useQuery({
    queryKey: keys.listings(filters, page),
    queryFn: ({ signal }) =>
      api<Paginated<ListingCard>>('/listings', {
        query: { ...filters, page, pageSize: PAGE_SIZE },
        signal,
      }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Natural-language search: the API extracts filters (Claude or rules) and returns the first results. */
export function useAiSearch(query: string, page: number) {
  return useQuery({
    queryKey: keys.aiSearch(query, page),
    queryFn: ({ signal }) =>
      api<AiSearchResponse>('/search/ai', {
        method: 'POST',
        body: { query, page, pageSize: PAGE_SIZE },
        signal,
      }),
    enabled: query.trim().length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
}
