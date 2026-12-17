import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { AuthShell } from '@/components/auth/auth-shell';
import { RegisterForm } from '@/components/auth/register-form';
import { resolveLocale } from '@/i18n/params';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/register'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'nav' });
  return { title: t('signUp') };
}

export default async function RegisterPage({ params }: PageProps<'/[locale]/register'>) {
  await resolveLocale(params);
  const t = await getTranslations('auth');
  return (
    <AuthShell title={t('registerTitle')} subtitle={t('registerSubtitle')}>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
