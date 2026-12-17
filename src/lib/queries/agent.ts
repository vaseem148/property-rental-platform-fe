'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { AgentAnalytics, AgentListing, ListingDetail, ListingInput } from '../api/types';
import { keys } from './keys';

export function useAgentListings() {
  return useQuery({
    queryKey: keys.agentListings,
    queryFn: ({ signal }) => api<AgentListing[]>('/agent/listings', { signal }),
  });
}

export function useAgentListing(id: string) {
  return useQuery({
    queryKey: keys.agentListing(id),
    queryFn: ({ signal }) => api<ListingDetail>(`/agent/listings/${id}`, { signal }),
  });
}

export function useSaveListing(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ListingInput) =>
      id
        ? api<ListingDetail>(`/agent/listings/${id}`, { method: 'PATCH', body: input })
        : api<ListingDetail>('/agent/listings', { method: 'POST', body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['agent'] }),
  });
}

export function useSetListingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'rented' }) =>
      api<ListingDetail>(`/agent/listings/${id}/status`, { method: 'PATCH', body: { status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['agent'] }),
  });
}

export function useDeleteListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/agent/listings/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['agent'] }),
  });
}

export function useUploadImages() {
  return useMutation({
    mutationFn: (files: File[]) => {
      const form = new FormData();
      files.forEach((file) => form.append('files', file));
      return api<{ urls: string[] }>('/uploads/images', { method: 'POST', body: form });
    },
  });
}

export function useAnalytics(days: number) {
  return useQuery({
    queryKey: keys.analytics(days),
    queryFn: ({ signal }) => api<AgentAnalytics>('/agent/analytics', { query: { days }, signal }),
  });
}
