import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ListingForm } from '@/components/agent/listing-form';
import { PageHeader } from '@/components/states/states';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/agent/listings/new'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'agent' }))('newListing') };
}

export default async function NewListingPage({
  params,
}: PageProps<'/[locale]/agent/listings/new'>) {
  await resolveLocale(params);
  const t = await getTranslations('agent');
  return (
    <>
      <PageHeader title={t('newListing')} subtitle={t('listingsSubtitle')} />
      <ListingForm />
    </>
  );
}
