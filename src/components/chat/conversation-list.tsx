'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Avatar } from '@/components/ui/avatar';
import { Link } from '@/i18n/navigation';
import type { ConversationSummary } from '@/lib/api/types';
import { formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';

export function ConversationList({
  conversations,
  activeId,
  currentUserId,
}: {
  conversations: ConversationSummary[];
  activeId: string | null;
  currentUserId: string;
}) {
  const t = useTranslations('chat');
  const locale = useLocale();
  return (
    <ul className="grid">
      {conversations.map((conversation) => {
        const title = locale === 'ar' ? conversation.listing.titleAr : conversation.listing.titleEn;
        const mine = conversation.lastMessage?.senderId === currentUserId;
        return (
          <li key={conversation.id}>
            <Link
              href={{ pathname: '/messages', query: { c: conversation.id } }}
              aria-current={conversation.id === activeId ? 'true' : undefined}
              className={cn(
                'flex gap-3 border-b px-4 py-4 transition-colors hover:bg-secondary/60',
                conversation.id === activeId && 'bg-sand/40 hover:bg-sand/40',
              )}
            >
              <Avatar name={conversation.counterpart.name} />
              <div className="grid min-w-0 flex-1 gap-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-medium">{conversation.counterpart.name}</span>
                  <time className="shrink-0 text-xs text-muted-foreground">
                    {formatRelative(conversation.lastMessageAt, locale)}
                  </time>
                </div>
                <span className="truncate text-xs text-muted-foreground">{title}</span>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'truncate text-sm',
                      conversation.unreadCount ? 'font-medium' : 'text-muted-foreground',
                    )}
                  >
                    {conversation.lastMessage
                      ? `${mine ? `${t('you')}: ` : ''}${conversation.lastMessage.body}`
                      : '—'}
                  </span>
                  {conversation.unreadCount > 0 && (
                    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] leading-5 font-semibold tabular-nums">
                      {conversation.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
