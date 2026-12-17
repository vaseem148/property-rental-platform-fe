import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { EditListingView } from '@/components/agent/edit-listing-view';
import { PageHeader } from '@/components/states/states';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/agent/listings/[id]/edit'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'agent' }))('editListing') };
}

export default async function EditListingPage({
  params,
}: PageProps<'/[locale]/agent/listings/[id]/edit'>) {
  const { id } = await params;
  await resolveLocale(params);
  const t = await getTranslations('agent');
  return (
    <>
      <PageHeader title={t('editListing')} subtitle={t('listingsSubtitle')} />
      <EditListingView id={id} />
    </>
  );
}
