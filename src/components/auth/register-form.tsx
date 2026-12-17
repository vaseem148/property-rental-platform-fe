'use client';

import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Segmented } from '@/components/ui/segmented';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/auth-provider';
import { usePostAuthRedirect } from './use-post-auth-redirect';

export function RegisterForm() {
  const t = useTranslations('auth');
  const tc = useTranslations('common');
  const { register } = useAuth();
  const redirect = usePostAuthRedirect();
  const initialRole = useSearchParams().get('role') === 'agent' ? 'agent' : 'tenant';
  const [role, setRole] = useState<'tenant' | 'agent'>(initialRole);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    agencyName: '',
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState(false);

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setErrors([]);
    try {
      const user = await register({
        role,
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
        agencyName: role === 'agent' ? form.agencyName || undefined : undefined,
      });
      toast.success(t('welcome', { name: user.name.split(' ')[0] ?? user.name }));
      redirect(user.role);
    } catch (err) {
      setErrors(
        err instanceof ApiError
          ? err.details.length
            ? err.details
            : [err.message]
          : [tc('errorTitle')],
      );
      setPending(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-4">
      <div className="grid gap-2">
        <span className="text-sm font-medium">{t('iAm')}</span>
        <Segmented
          label={t('iAm')}
          value={role}
          onChange={setRole}
          options={[
            { value: 'tenant', label: t('roleTenant') },
            { value: 'agent', label: t('roleAgent') },
          ]}
          className="w-fit"
        />
      </div>
      <Field label={t('name')} htmlFor="name">
        <Input
          id="name"
          autoComplete="name"
          required
          minLength={2}
          value={form.name}
          onChange={update('name')}
        />
      </Field>
      <Field label={t('email')} htmlFor="email">
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={update('email')}
        />
      </Field>
      <Field label={t('password')} htmlFor="password" hint={t('passwordHint')}>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={form.password}
          onChange={update('password')}
        />
      </Field>
      <Field label={t('phone')} htmlFor="phone">
        <Input
          id="phone"
          type="tel"
          autoComplete="tel"
          dir="ltr"
          value={form.phone}
          onChange={update('phone')}
        />
      </Field>
      {role === 'agent' && (
        <Field label={t('agencyName')} htmlFor="agency">
          <Input
            id="agency"
            autoComplete="organization"
            value={form.agencyName}
            onChange={update('agencyName')}
          />
        </Field>
      )}
      {errors.length > 0 && (
        <ul
          role="alert"
          className="grid gap-1 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? tc('loading') : t('submitRegister')}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {t('haveAccount')}{' '}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {t('submitLogin')}
        </Link>
      </p>
    </form>
  );
}
