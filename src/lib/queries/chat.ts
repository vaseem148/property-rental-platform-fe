'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { ChatMessage, ConversationSummary } from '../api/types';
import { useAuth } from '../auth/auth-provider';
import { keys } from './keys';

const canChat = (role?: string) => role === 'tenant' || role === 'agent';

export function useConversations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: keys.conversations,
    queryFn: ({ signal }) => api<ConversationSummary[]>('/conversations', { signal }),
    enabled: canChat(user?.role),
  });
}

export function useUnreadCount() {
  const { user } = useAuth();
  return useQuery({
    queryKey: keys.unreadCount,
    queryFn: ({ signal }) => api<{ count: number }>('/conversations/unread-count', { signal }),
    enabled: canChat(user?.role),
    select: (data) => data.count,
    refetchInterval: 60_000,
  });
}

export function useMessages(conversationId: string | null) {
  return useQuery({
    queryKey: keys.messages(conversationId ?? ''),
    queryFn: ({ signal }) =>
      api<ChatMessage[]>(`/conversations/${conversationId}/messages`, {
        query: { limit: 100 },
        signal,
      }),
    enabled: Boolean(conversationId),
  });
}

export function useStartConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { listingId: string; message?: string }) =>
      api<ConversationSummary>('/conversations', { method: 'POST', body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.conversations }),
  });
}

/** Adds a message to the cached thread once (socket echoes and REST replies can both deliver it). */
export function appendMessage(list: ChatMessage[] | undefined, message: ChatMessage) {
  if (!list) return list;
  return list.some((item) => item.id === message.id) ? list : [...list, message];
}
