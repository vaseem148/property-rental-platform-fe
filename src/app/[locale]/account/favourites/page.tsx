import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FavouritesView } from '@/components/account/favourites-view';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/account/favourites'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'nav' }))('favourites') };
}

export default async function FavouritesPage({
  params,
}: PageProps<'/[locale]/account/favourites'>) {
  await resolveLocale(params);
  return <FavouritesView />;
}
