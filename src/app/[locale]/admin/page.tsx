import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminOverview } from '@/components/admin/admin-overview';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/admin'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'admin' }))('overviewTitle') };
}

export default async function AdminOverviewPage({ params }: PageProps<'/[locale]/admin'>) {
  await resolveLocale(params);
  return <AdminOverview />;
}
