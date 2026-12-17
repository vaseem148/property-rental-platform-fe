'use client';

import { PhoneIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Link, usePathname } from '@/i18n/navigation';
import type { AgentSummary } from '@/lib/api/types';
import { useAuth } from '@/lib/auth/auth-provider';
import { BookViewingDialog, MessageAgentDialog } from './contact-dialogs';

export function AgentCard({
  agent,
  listingId,
  available,
}: {
  agent: AgentSummary;
  listingId: string;
  available: boolean;
}) {
  const t = useTranslations('listing');
  const nav = useTranslations('nav');
  const { status, user } = useAuth();
  const pathname = usePathname();
  const phoneDigits = agent.phone?.replace(/[^\d]/g, '');

  return (
    <div className="grid gap-5">
      <div className="flex items-center gap-3">
        <Avatar name={agent.name} className="size-12" />
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{t('listedBy')}</p>
          <p className="truncate font-semibold">{agent.name}</p>
          {agent.agencyName && (
            <p className="truncate text-sm text-muted-foreground">{agent.agencyName}</p>
          )}
        </div>
      </div>
      {agent.languages.length > 0 && (
        <p className="text-sm text-muted-foreground">
          {t('speaks', { languages: agent.languages.join(' · ') })}
        </p>
      )}

      {available && status === 'authenticated' && user.role === 'tenant' ? (
        <div className="grid gap-2">
          <BookViewingDialog listingId={listingId} />
          <MessageAgentDialog listingId={listingId} agentName={agent.name} />
        </div>
      ) : available && status === 'anonymous' ? (
        <div className="grid gap-2">
          <Button size="lg" asChild>
            <Link href={{ pathname: '/login', query: { next: pathname } }}>{nav('signIn')}</Link>
          </Button>
          <p className="text-center text-xs text-muted-foreground">{t('signInToContact')}</p>
        </div>
      ) : null}

      {phoneDigits && (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" asChild>
            <a href={`tel:+${phoneDigits}`}>
              <PhoneIcon />
              {t('call')}
            </a>
          </Button>
          <Button variant="secondary" asChild>
            <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noreferrer">
              {t('whatsapp')}
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
