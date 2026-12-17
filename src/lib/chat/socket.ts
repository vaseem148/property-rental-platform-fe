'use client';

import { io, type Socket } from 'socket.io-client';
import { useSyncExternalStore } from 'react';
import { getAccessToken } from '../api/client';
import { SOCKET_URL } from '../config';

// Event names shared with the API's chat gateway.
export const ChatEvents = {
  join: 'conversation:join',
  leave: 'conversation:leave',
  send: 'message:send',
  typing: 'typing',
  read: 'conversation:read',
  newMessage: 'message:new',
} as const;

export type Ack<T = void> = { ok: true; data?: T } | { ok: false; error: string };

export interface TypingEvent {
  conversationId: string;
  userId: string;
  name: string;
  isTyping: boolean;
}

// One socket per signed-in user, shared through a tiny external store.
let current: Socket | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function openChatSocket(): { socket: Socket; close: () => void } {
  const socket = io(`${SOCKET_URL}/chat`, {
    // A function, so every (re)connect sends the current access token.
    auth: (callback) => callback({ token: getAccessToken() ?? '' }),
    transports: ['websocket'],
    reconnectionDelayMax: 10_000,
  });
  current = socket;
  notify();
  return {
    socket,
    close: () => {
      socket.disconnect();
      if (current === socket) {
        current = null;
        notify();
      }
    },
  };
}

export function useChatSocket(): Socket | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => null,
  );
}

export function useSocketConnected(socket: Socket | null): boolean {
  return useSyncExternalStore(
    (listener) => {
      socket?.on('connect', listener);
      socket?.on('disconnect', listener);
      return () => {
        socket?.off('connect', listener);
        socket?.off('disconnect', listener);
      };
    },
    () => socket?.connected ?? false,
    () => true,
  );
}

export async function emitWithAck<T = void>(
  socket: Socket,
  event: string,
  payload: unknown,
): Promise<Ack<T>> {
  try {
    return (await socket.timeout(8000).emitWithAck(event, payload)) as Ack<T>;
  } catch {
    return { ok: false, error: 'timeout' };
  }
}
