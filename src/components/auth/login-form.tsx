'use client';

import { BriefcaseIcon, HomeIcon, ShieldIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/auth-provider';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/lib/constants';
import { usePostAuthRedirect } from './use-post-auth-redirect';

const DEMO_ICONS = { tenant: HomeIcon, agent: BriefcaseIcon, admin: ShieldIcon } as const;

export function LoginForm() {
  const t = useTranslations('auth');
  const tc = useTranslations('common');
  const { login } = useAuth();
  const redirect = usePostAuthRedirect();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const signIn = async (credentials: { email: string; password: string }, source: string) => {
    setPending(source);
    setError(null);
    try {
      const user = await login(credentials.email, credentials.password);
      toast.success(t('welcome', { name: user.name.split(' ')[0] ?? user.name }));
      redirect(user.role);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? t('invalid')
          : err instanceof ApiError
            ? err.message
            : tc('errorTitle'),
      );
      setPending(null);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void signIn({ email, password }, 'form');
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardContent className="grid gap-4 p-6">
          <div className="grid gap-1">
            <h2 className="font-semibold">{t('demoTitle')}</h2>
            <p className="text-sm text-muted-foreground">
              {t('demoBody', { password: DEMO_PASSWORD })}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((account) => {
              const Icon = DEMO_ICONS[account.role];
              return (
                <Button
                  key={account.role}
                  type="button"
                  variant="outline"
                  className="h-auto flex-col gap-1.5 rounded-xl py-3"
                  disabled={pending !== null}
                  onClick={() =>
                    void signIn({ email: account.email, password: DEMO_PASSWORD }, account.role)
                  }
                >
                  <Icon className="size-5 text-gold" />
                  {pending === account.role ? tc('loading') : t(`demo.${account.role}`)}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <form onSubmit={submit} className="grid gap-4" noValidate>
        <Field label={t('email')} htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field label={t('password')} htmlFor="password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}
        <Button type="submit" size="lg" disabled={pending !== null || !email || !password}>
          {pending === 'form' ? tc('loading') : t('submitLogin')}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {t('noAccount')}{' '}
        <Link
          href="/register"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {t('submitRegister')}
        </Link>
      </p>
    </div>
  );
}
