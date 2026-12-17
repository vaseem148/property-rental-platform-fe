import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SavedSearchesView } from '@/components/account/saved-searches-view';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/account/searches'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'nav' }))('savedSearches') };
}

export default async function SavedSearchesPage({
  params,
}: PageProps<'/[locale]/account/searches'>) {
  await resolveLocale(params);
  return <SavedSearchesView />;
}
