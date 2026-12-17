'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeftIcon, SendHorizontalIcon, WifiOffIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ListingImage } from '@/components/listings/listing-image';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { api } from '@/lib/api/client';
import type { ChatMessage, ConversationSummary } from '@/lib/api/types';
import {
  ChatEvents,
  emitWithAck,
  type TypingEvent,
  useChatSocket,
  useSocketConnected,
} from '@/lib/chat/socket';
import { formatAed, formatTime } from '@/lib/format';
import { appendMessage, useMessages } from '@/lib/queries/chat';
import { keys } from '@/lib/queries/keys';
import { cn } from '@/lib/utils';

const TYPING_TIMEOUT_MS = 3000;

export function MessageThread({
  conversation,
  currentUserId,
}: {
  conversation: ConversationSummary;
  currentUserId: string;
}) {
  const t = useTranslations('chat');
  const tc = useTranslations('common');
  const locale = useLocale();
  const queryClient = useQueryClient();
  const socket = useChatSocket();
  const connected = useSocketConnected(socket);
  const { data: messages, isPending } = useMessages(conversation.id);
  const [draft, setDraft] = useState('');
  const [typingName, setTypingName] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const lastTypingSent = useRef(0);
  const conversationId = conversation.id;

  // Join the room for typing indicators and read receipts while the thread is open.
  useEffect(() => {
    if (!socket || !connected) return;
    void emitWithAck(socket, ChatEvents.join, { conversationId });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onTyping = (event: TypingEvent) => {
      if (event.conversationId !== conversationId || event.userId === currentUserId) return;
      clearTimeout(timer);
      setTypingName(event.isTyping ? event.name : null);
      if (event.isTyping) timer = setTimeout(() => setTypingName(null), TYPING_TIMEOUT_MS);
    };
    socket.on(ChatEvents.typing, onTyping);
    return () => {
      clearTimeout(timer);
      socket.off(ChatEvents.typing, onTyping);
      void emitWithAck(socket, ChatEvents.leave, { conversationId });
    };
  }, [socket, connected, conversationId, currentUserId]);

  // Mark as read whenever the counterpart's latest message is unread.
  const unreadFromThem =
    messages?.some((message) => message.senderId !== currentUserId && !message.readAt) ?? false;
  useEffect(() => {
    if (!unreadFromThem) return;
    void api(`/conversations/${conversationId}/read`, { method: 'POST' }).then(() => {
      void queryClient.invalidateQueries({ queryKey: keys.unreadCount });
      void queryClient.invalidateQueries({ queryKey: keys.conversations });
    });
  }, [unreadFromThem, conversationId, queryClient]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [messages?.length, typingName]);

  const onDraftChange = (value: string) => {
    setDraft(value);
    if (socket?.connected && Date.now() - lastTypingSent.current > 1500) {
      lastTypingSent.current = Date.now();
      socket.emit(ChatEvents.typing, { conversationId, isTyping: true });
    }
  };

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setSending(true);
    try {
      let message: ChatMessage | undefined;
      if (socket?.connected) {
        const ack = await emitWithAck<ChatMessage>(socket, ChatEvents.send, {
          conversationId,
          body,
        });
        if (ack.ok) message = ack.data;
      }
      // Fall back to REST when the socket is down or the ack failed.
      message ??= await api<ChatMessage>(`/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: { body },
      });
      queryClient.setQueryData<ChatMessage[]>(keys.messages(conversationId), (list) =>
        appendMessage(list, message),
      );
      void queryClient.invalidateQueries({ queryKey: keys.conversations });
      setDraft('');
      lastTypingSent.current = 0;
      socket?.emit(ChatEvents.typing, { conversationId, isTyping: false });
    } catch {
      toast.error(tc('errorTitle'));
    } finally {
      setSending(false);
    }
  };

  const title = locale === 'ar' ? conversation.listing.titleAr : conversation.listing.titleEn;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <Button variant="ghost" size="icon-sm" className="md:hidden" asChild>
          <Link href="/messages" aria-label={tc('back')}>
            <ArrowLeftIcon className="rtl:rotate-180" />
          </Link>
        </Button>
        <Link
          href={`/listings/${conversation.listing.id}`}
          className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-secondary"
        >
          <ListingImage
            src={conversation.listing.image}
            alt={title}
            fill
            sizes="44px"
            className="object-cover"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{conversation.counterpart.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {t('about')}: {title} ·{' '}
            {formatAed(conversation.listing.annualRent, locale, { compact: true })}
          </p>
        </div>
        {socket && !connected && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <WifiOffIcon className="size-3.5" />
            {t('offline')}
          </span>
        )}
      </header>

      <div
        ref={scroller}
        className="flex-1 overflow-y-auto bg-background/60 px-4 py-5"
        aria-live="polite"
      >
        {isPending ? (
          <div className="grid gap-3">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="ms-auto h-10 w-1/2" />
          </div>
        ) : (
          <ol className="grid gap-2">
            {messages?.map((message) => {
              const mine = message.senderId === currentUserId;
              return (
                <li key={message.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
                  <div
                    className={cn(
                      'max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-xs',
                      mine
                        ? 'rounded-ee-sm bg-primary text-primary-foreground'
                        : 'rounded-es-sm border bg-card',
                    )}
                  >
                    <p className="whitespace-pre-wrap" dir="auto">
                      {message.body}
                    </p>
                    <time
                      className={cn(
                        'mt-1 block text-[11px]',
                        mine ? 'text-primary-foreground/70' : 'text-muted-foreground',
                      )}
                    >
                      {formatTime(message.createdAt, locale)}
                    </time>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        {typingName && (
          <p className="mt-3 text-xs text-muted-foreground italic">
            {t('typing', { name: typingName })}
          </p>
        )}
      </div>

      <form
        onSubmit={(event) => void send(event)}
        className="flex items-end gap-2 border-t bg-card p-3"
      >
        <label htmlFor="chat-draft" className="sr-only">
          {t('placeholder')}
        </label>
        <textarea
          id="chat-draft"
          rows={1}
          dir="auto"
          value={draft}
          maxLength={2000}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder={t('placeholder')}
          className="max-h-32 min-h-10 flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
        />
        <Button
          type="submit"
          size="icon"
          disabled={sending || !draft.trim()}
          aria-label={t('send')}
        >
          <SendHorizontalIcon className="rtl:rotate-180" />
        </Button>
      </form>
    </div>
  );
}
