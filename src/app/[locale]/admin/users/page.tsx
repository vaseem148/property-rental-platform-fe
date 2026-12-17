import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { UsersView } from '@/components/admin/users-view';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/admin/users'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'admin' }))('usersTitle') };
}

export default async function UsersPage({ params }: PageProps<'/[locale]/admin/users'>) {
  await resolveLocale(params);
  return <UsersView />;
}
