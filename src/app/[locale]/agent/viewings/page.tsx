import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/states/states';
import { ViewingsList } from '@/components/viewings/viewings-list';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/agent/viewings'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'agent' }))('viewingsTitle') };
}

export default async function AgentViewingsPage({ params }: PageProps<'/[locale]/agent/viewings'>) {
  await resolveLocale(params);
  const t = await getTranslations('agent');
  return (
    <>
      <PageHeader title={t('viewingsTitle')} />
      <ViewingsList perspective="agent" />
    </>
  );
}
