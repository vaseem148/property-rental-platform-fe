import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AgentListingsView } from '@/components/agent/agent-listings-view';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/agent/listings'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'agent' }))('listingsTitle') };
}

export default async function AgentListingsPage({ params }: PageProps<'/[locale]/agent/listings'>) {
  await resolveLocale(params);
  return <AgentListingsView />;
}
