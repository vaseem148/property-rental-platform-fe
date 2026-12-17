import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { AREAS, areaName } from '@/lib/constants';
import { Logo } from './logo';

export function SiteFooter({ locale }: { locale: string }) {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');
  return (
    <footer className="mt-24 border-t bg-card/60">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid content-start gap-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">{t('tagline')}</p>
          <p className="max-w-sm text-xs text-muted-foreground">{t('disclaimer')}</p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">{t('explore')}</h2>
          <ul className="grid gap-2 text-sm text-muted-foreground">
            {AREAS.slice(0, 5).map((area) => (
              <li key={area.slug}>
                <Link
                  href={{ pathname: '/search', query: { area: area.slug } }}
                  className="hover:text-foreground"
                >
                  {areaName(area.slug, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">{t('forAgents')}</h2>
          <ul className="grid gap-2 text-sm text-muted-foreground">
            <li>
              <Link
                href={{ pathname: '/register', query: { role: 'agent' } }}
                className="hover:text-foreground"
              >
                {nav('listProperty')}
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-foreground">
                {nav('signIn')}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="container-page border-t py-5 text-xs text-muted-foreground">
        {t('builtWith')}
      </div>
    </footer>
  );
}
