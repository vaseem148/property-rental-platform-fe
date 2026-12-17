'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { refreshSession } from '../api/client';
import type { ChatMessage } from '../api/types';
import { useAuth } from '../auth/auth-provider';
import { appendMessage } from '../queries/chat';
import { keys } from '../queries/keys';
import { ChatEvents, openChatSocket } from './socket';

/** Keeps a socket open for tenants and agents and folds live events into the query cache. */
export function ChatSocketBridge() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user && user.role !== 'admin' ? user.id : null;

  useEffect(() => {
    if (!userId) return;
    const { socket, close } = openChatSocket();

    socket.on(ChatEvents.newMessage, (message: ChatMessage) => {
      queryClient.setQueryData<ChatMessage[]>(keys.messages(message.conversationId), (list) =>
        appendMessage(list, message),
      );
      void queryClient.invalidateQueries({ queryKey: keys.conversations });
      void queryClient.invalidateQueries({ queryKey: keys.unreadCount });
    });
    socket.on(ChatEvents.read, ({ conversationId }: { conversationId: string }) => {
      void queryClient.invalidateQueries({ queryKey: keys.messages(conversationId) });
      void queryClient.invalidateQueries({ queryKey: keys.conversations });
    });
    // The handshake is authenticated with the 15-minute access token; refresh and retry once.
    socket.on('connect_error', (error) => {
      if (error.message !== 'unauthorized') return;
      void refreshSession().then((session) => {
        if (session) socket.connect();
      });
    });

    return close;
  }, [userId, queryClient]);

  return null;
}
