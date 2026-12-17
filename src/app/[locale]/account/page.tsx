import { redirect } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/params';

export default async function AccountPage({ params }: PageProps<'/[locale]/account'>) {
  const locale = await resolveLocale(params);
  redirect({ href: '/account/favourites', locale });
}
