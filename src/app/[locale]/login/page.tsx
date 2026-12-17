import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { AuthShell } from '@/components/auth/auth-shell';
import { LoginForm } from '@/components/auth/login-form';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/login'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'nav' });
  return { title: t('signIn') };
}

export default async function LoginPage({ params }: PageProps<'/[locale]/login'>) {
  await resolveLocale(params);
  const t = await getTranslations('auth');
  return (
    <AuthShell title={t('loginTitle')} subtitle={t('loginSubtitle')}>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
