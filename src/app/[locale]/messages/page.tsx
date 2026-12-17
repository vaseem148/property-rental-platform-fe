import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { MessagesView } from '@/components/chat/messages-view';
import { RequireRole } from '@/components/states/require-role';
import { PageSpinner } from '@/components/states/states';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/messages'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'chat' }))('title') };
}

export default async function MessagesPage({ params }: PageProps<'/[locale]/messages'>) {
  await resolveLocale(params);
  const t = await getTranslations('chat');
  return (
    <div className="container-page py-6 md:py-8">
      <h1 className="mb-5 font-display text-3xl font-semibold">{t('title')}</h1>
      <RequireRole roles={['tenant', 'agent']}>
        <Suspense fallback={<PageSpinner />}>
          <MessagesView />
        </Suspense>
      </RequireRole>
    </div>
  );
}
