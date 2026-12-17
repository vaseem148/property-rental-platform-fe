'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { Viewing, ViewingAction } from '../api/types';
import { keys } from './keys';

export function useViewings() {
  return useQuery({
    queryKey: keys.viewings,
    queryFn: ({ signal }) => api<Viewing[]>('/viewings', { signal }),
  });
}

export function useRequestViewing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { listingId: string; scheduledAt: string; note?: string }) =>
      api<Viewing>('/viewings', { method: 'POST', body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.viewings }),
  });
}

export function useViewingAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: string;
      action: ViewingAction;
      scheduledAt?: string;
      note?: string;
    }) => api<Viewing>(`/viewings/${id}/actions`, { method: 'POST', body }),
    onSuccess: (viewing) => {
      queryClient.setQueryData<Viewing[]>(keys.viewings, (list) =>
        list?.map((item) => (item.id === viewing.id ? viewing : item)),
      );
      void queryClient.invalidateQueries({ queryKey: ['agent', 'analytics'] });
    },
  });
}
