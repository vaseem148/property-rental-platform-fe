'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { ListingCard } from '../api/types';
import { useAuth } from '../auth/auth-provider';
import { keys } from './keys';

export function useFavouriteIds() {
  const { user } = useAuth();
  return useQuery({
    queryKey: keys.favouriteIds,
    queryFn: ({ signal }) => api<string[]>('/favourites/ids', { signal }),
    enabled: user?.role === 'tenant',
    select: (ids) => new Set(ids),
  });
}

export function useFavourites() {
  return useQuery({
    queryKey: keys.favourites,
    queryFn: ({ signal }) => api<ListingCard[]>('/favourites', { signal }),
  });
}

/** Optimistically flips the heart, then reconciles with the server. */
export function useToggleFavourite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ listingId, favourite }: { listingId: string; favourite: boolean }) =>
      api<void>(`/favourites/${listingId}`, { method: favourite ? 'PUT' : 'DELETE' }),
    onMutate: async ({ listingId, favourite }) => {
      await queryClient.cancelQueries({ queryKey: keys.favouriteIds });
      const previous = queryClient.getQueryData<string[]>(keys.favouriteIds);
      queryClient.setQueryData<string[]>(keys.favouriteIds, (ids = []) =>
        favourite ? [...new Set([...ids, listingId])] : ids.filter((id) => id !== listingId),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(keys.favouriteIds, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['favourites'] }),
  });
}
