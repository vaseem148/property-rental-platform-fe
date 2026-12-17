'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type {
  AdminListing,
  AdminUser,
  Paginated,
  PlatformStats,
  PublicUser,
  Role,
} from '../api/types';
import { keys } from './keys';

export type ModerationFilter = 'pending' | 'active' | 'rented' | 'draft' | 'all';

export function useAdminStats() {
  return useQuery({
    queryKey: keys.adminStats,
    queryFn: ({ signal }) => api<PlatformStats>('/admin/stats', { signal }),
  });
}

export function useAdminListings(status: ModerationFilter, page: number) {
  return useQuery({
    queryKey: keys.adminListings(status, page),
    queryFn: ({ signal }) =>
      api<Paginated<AdminListing>>('/admin/listings', {
        query: { status, page, pageSize: 10 },
        signal,
      }),
    placeholderData: keepPreviousData,
  });
}

export function useModerateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      decision,
      reason,
    }: {
      id: string;
      decision: 'approve' | 'reject';
      reason?: string;
    }) =>
      api<void>(`/admin/listings/${id}/${decision}`, {
        method: 'POST',
        body: decision === 'reject' ? { reason } : undefined,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });
}

export function useAdminUsers(role: Role | '', q: string, page: number) {
  return useQuery({
    queryKey: keys.adminUsers(role, q, page),
    queryFn: ({ signal }) =>
      api<Paginated<AdminUser>>('/admin/users', { query: { role, q, page, pageSize: 20 }, signal }),
    placeholderData: keepPreviousData,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; role?: Role; isActive?: boolean }) =>
      api<PublicUser>(`/admin/users/${id}`, { method: 'PATCH', body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });
}
