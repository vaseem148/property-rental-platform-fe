import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AgentOverview } from '@/components/agent/agent-overview';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/agent'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'nav' }))('dashboard') };
}

export default async function AgentDashboardPage({ params }: PageProps<'/[locale]/agent'>) {
  await resolveLocale(params);
  return <AgentOverview />;
}
