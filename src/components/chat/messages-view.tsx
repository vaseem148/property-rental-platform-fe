'use client';

import { MessagesSquareIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { EmptyState, ErrorState, PageSpinner } from '@/components/states/states';
import { useAuth } from '@/lib/auth/auth-provider';
import { useConversations } from '@/lib/queries/chat';
import { cn } from '@/lib/utils';
import { ConversationList } from './conversation-list';
import { MessageThread } from './message-thread';

export function MessagesView() {
  const t = useTranslations('chat');
  const tc = useTranslations('common');
  const { user } = useAuth();
  const activeId = useSearchParams().get('c');
  const { data: conversations, isPending, isError } = useConversations();

  if (!user) return null;
  if (isPending) return <PageSpinner />;
  if (isError) return <ErrorState title={tc('errorTitle')} body={tc('errorBody')} />;
  if (conversations.length === 0) {
    return (
      <EmptyState
        icon={MessagesSquareIcon}
        title={t('empty')}
        body={user.role === 'agent' ? t('emptyAgent') : t('emptyTenant')}
      />
    );
  }

  const active = conversations.find((conversation) => conversation.id === activeId) ?? null;

  return (
    <div className="grid h-[calc(100dvh-11rem)] min-h-[480px] overflow-hidden rounded-2xl border bg-card md:grid-cols-[340px_minmax(0,1fr)]">
      <aside className={cn('min-h-0 overflow-y-auto border-e', active && 'max-md:hidden')}>
        <ConversationList
          conversations={conversations}
          activeId={active?.id ?? null}
          currentUserId={user.id}
        />
      </aside>
      <section className={cn('min-h-0', !active && 'max-md:hidden')}>
        {active ? (
          <MessageThread key={active.id} conversation={active} currentUserId={user.id} />
        ) : (
          <div className="grid h-full place-items-center p-6">
            <EmptyState icon={MessagesSquareIcon} title={t('select')} className="border-none" />
          </div>
        )}
      </section>
    </div>
  );
}
