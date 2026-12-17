'use client';

import { LogOutIcon, MenuIcon, UserRoundIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Suspense } from 'react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth/auth-provider';
import { useUnreadCount } from '@/lib/queries/chat';
import { cn } from '@/lib/utils';
import { LocaleSwitcher } from './locale-switcher';
import { Logo } from './logo';
import { type NavLink, navLinksFor } from './nav-links';

export function SiteHeader() {
  const t = useTranslations('nav');
  const { status, user, logout } = useAuth();
  const router = useRouter();
  const links = navLinksFor(user?.role ?? null);

  const signOut = async () => {
    await logout();
    toast.success(t('signOut'));
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link) => (
            <HeaderLink key={link.key} link={link} />
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1.5">
          <Suspense>
            <LocaleSwitcher className="hidden sm:inline-flex" />
          </Suspense>

          {status === 'authenticated' ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="hidden cursor-pointer rounded-full ring-ring/50 outline-none focus-visible:ring-[3px] md:block"
                  aria-label={t('account')}
                >
                  <Avatar name={user.name} className="size-9 text-sm" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div className="font-medium">{user.name}</div>
                  <div className="text-xs text-muted-foreground">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {user.role === 'tenant' && (
                  <DropdownMenuItem onSelect={() => router.push('/account/searches')}>
                    <UserRoundIcon />
                    {t('savedSearches')}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onSelect={() => void signOut()}>
                  <LogOutIcon />
                  {t('signOut')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : status === 'anonymous' ? (
            <div className="hidden items-center gap-1.5 md:flex">
              <Button variant="ghost" asChild>
                <Link href="/login">{t('signIn')}</Link>
              </Button>
              <Button variant="default" asChild>
                <Link href={{ pathname: '/register', query: { role: 'agent' } }}>
                  {t('listProperty')}
                </Link>
              </Button>
            </div>
          ) : (
            <div className="hidden h-9 w-24 md:block" />
          )}

          <MobileMenu links={links} onSignOut={signOut} />
        </div>
      </div>
    </header>
  );
}

function HeaderLink({ link }: { link: NavLink }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const active =
    pathname === link.href || (link.href !== '/' && pathname.startsWith(`${link.href}/`));
  return (
    <Link
      href={link.href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm transition-colors hover:bg-secondary',
        active ? 'font-medium text-foreground' : 'text-muted-foreground',
      )}
    >
      {t(link.key)}
      {link.key === 'messages' && <UnreadBadge />}
    </Link>
  );
}

function UnreadBadge() {
  const { data: count } = useUnreadCount();
  if (!count) return null;
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] leading-5 font-semibold text-accent-foreground tabular-nums">
      {count > 99 ? '99+' : count}
    </span>
  );
}

function MobileMenu({ links, onSignOut }: { links: NavLink[]; onSignOut: () => Promise<void> }) {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const { status, user } = useAuth();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label={t('menu')}>
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent closeLabel={tc('close')}>
        <SheetTitle className="font-display text-xl">{user ? user.name : t('menu')}</SheetTitle>
        <nav className="grid gap-1" aria-label="Mobile">
          {links.map((link) => (
            <SheetClose asChild key={link.key}>
              <Link
                href={link.href}
                className="flex items-center justify-between rounded-lg px-3 py-3 text-base hover:bg-secondary"
              >
                {t(link.key)}
                {link.key === 'messages' && <UnreadBadge />}
              </Link>
            </SheetClose>
          ))}
        </nav>
        <div className="mt-auto grid gap-2">
          <Suspense>
            <LocaleSwitcher className="justify-center border" />
          </Suspense>
          {status === 'authenticated' ? (
            <SheetClose asChild>
              <Button variant="outline" onClick={() => void onSignOut()}>
                <LogOutIcon />
                {t('signOut')}
              </Button>
            </SheetClose>
          ) : (
            <>
              <SheetClose asChild>
                <Button asChild>
                  <Link href="/login">{t('signIn')}</Link>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button variant="outline" asChild>
                  <Link href={{ pathname: '/register', query: { role: 'agent' } }}>
                    {t('listProperty')}
                  </Link>
                </Button>
              </SheetClose>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
