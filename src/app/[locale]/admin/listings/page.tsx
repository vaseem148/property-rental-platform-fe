import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ModerationView } from '@/components/admin/moderation-view';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/admin/listings'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return { title: (await getTranslations({ locale, namespace: 'admin' }))('moderationTitle') };
}

export default async function ModerationPage({ params }: PageProps<'/[locale]/admin/listings'>) {
  await resolveLocale(params);
  return <ModerationView />;
}
