import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/states/states';
import { ViewingsList } from '@/components/viewings/viewings-list';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/account/viewings'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'nav' }))('viewings') };
}

export default async function TenantViewingsPage({
  params,
}: PageProps<'/[locale]/account/viewings'>) {
  await resolveLocale(params);
  const t = await getTranslations('account');
  return (
    <>
      <PageHeader title={t('viewingsTitle')} />
      <ViewingsList perspective="tenant" />
    </>
  );
}
