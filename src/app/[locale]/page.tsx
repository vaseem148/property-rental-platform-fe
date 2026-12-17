import {
  ArrowUpRightIcon,
  MessagesSquareIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
} from 'lucide-react';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { ListingCard } from '@/components/listings/listing-card';
import { AiSearchBar } from '@/components/search/ai-search-bar';
import { EmptyState } from '@/components/states/states';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/params';
import type { AreaStats, ListingCard as Listing } from '@/lib/api/types';
import { serverFetchOr } from '@/lib/api/server';
import { AREAS, HERO_IMAGE } from '@/lib/constants';
import { formatAed, formatNumber } from '@/lib/format';

// Rendered per request so a sleeping API never gets baked into the page; the API responses
// themselves are cached for five minutes.
export const dynamic = 'force-dynamic';

const EXAMPLES = ['marina', 'ranches', 'jvc', 'arabic', 'hills', 'deira'] as const;

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const locale = await resolveLocale(params);
  const t = await getTranslations('home');

  const [featured, areaStats] = await Promise.all([
    serverFetchOr<Listing[]>('/listings/featured', [], { next: { revalidate: 300 } }),
    serverFetchOr<AreaStats[]>('/listings/areas', [], { next: { revalidate: 300 } }),
  ]);
  const totalHomes = areaStats.reduce((sum, area) => sum + area.listings, 0);
  const communities = AREAS.map((area) => ({
    area,
    stats: areaStats.find((stat) => stat.area === area.slug),
  }));

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[50%_35%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/70 via-primary/55 to-background" />
        <div className="container-page grid gap-8 pt-20 pb-24 md:pt-28 md:pb-32">
          <div className="grid max-w-3xl gap-5 text-primary-foreground">
            <p className="text-sm font-medium tracking-[0.2em] text-sand uppercase">
              {t('eyebrow')}
            </p>
            <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:text-6xl">
              {t('heroTitle')}
            </h1>
            <p className="max-w-2xl text-lg text-primary-foreground/85 md:text-xl">
              {t('heroSubtitle')}
            </p>
          </div>
          <div className="grid max-w-3xl gap-4">
            <AiSearchBar size="hero" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-primary-foreground/80">{t('examplesLabel')}:</span>
              {EXAMPLES.map((key) => (
                <Link
                  key={key}
                  href={{ pathname: '/search', query: { q: t(`examples.${key}`) } }}
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-sm text-primary-foreground backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  {t(`examples.${key}`)}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page -mt-10">
        <dl className="grid grid-cols-3 divide-x divide-border rounded-2xl border bg-card shadow-sm rtl:divide-x-reverse">
          <Stat value={formatNumber(totalHomes || 35, locale)} label={t('statHomes')} />
          <Stat value={formatNumber(AREAS.length, locale)} label={t('statCommunities')} />
          <Stat
            value={`${formatNumber(1, locale)}–${formatNumber(12, locale)}`}
            label={t('statCheques')}
          />
        </dl>
      </section>

      <section className="container-page mt-20">
        <SectionHeading title={t('communitiesTitle')} subtitle={t('communitiesSubtitle')} />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {communities.map(({ area, stats }) => (
            <li key={area.slug}>
              <Link
                href={{ pathname: '/search', query: { area: area.slug } }}
                className="group grid h-full gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-accent hover:bg-sand/30"
              >
                <span className="font-arabic text-xl text-gold" lang="ar">
                  {area.nameAr}
                </span>
                <span className="font-medium" lang="en">
                  {area.nameEn}
                </span>
                <span className="mt-auto flex items-end justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    {t('homesCount', { count: stats?.listings ?? 0 })}
                    {stats && (
                      <>
                        <br />
                        {t('fromPrice', {
                          price: formatAed(stats.minRent, locale, { compact: true }),
                        })}
                      </>
                    )}
                  </span>
                  <ArrowUpRightIcon className="size-4 transition-transform group-hover:-translate-y-0.5 rtl:-scale-x-100" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-20">
        <SectionHeading
          title={t('featuredTitle')}
          subtitle={t('featuredSubtitle')}
          action={
            <Button variant="outline" asChild>
              <Link href={{ pathname: '/search', query: { sort: 'popular' } }}>
                {t('featuredTitle')}
              </Link>
            </Button>
          }
        />
        {featured.length > 0 ? (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 6).map((listing, index) => (
              <ListingCard key={listing.id} listing={listing} priority={index < 3} />
            ))}
          </div>
        ) : (
          <EmptyState title={t('unavailable')} />
        )}
      </section>

      <section className="container-page mt-24">
        <div className="grid gap-10 rounded-3xl bg-primary px-6 py-12 text-primary-foreground md:px-12 md:py-16">
          <h2 className="font-display text-3xl font-semibold md:text-4xl">{t('howTitle')}</h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {[
              { icon: MessagesSquareIcon, title: t('how1Title'), body: t('how1Body') },
              { icon: SparklesIcon, title: t('how2Title'), body: t('how2Body') },
              { icon: SlidersHorizontalIcon, title: t('how3Title'), body: t('how3Body') },
            ].map((step, index) => (
              <li key={step.title} className="grid content-start gap-3">
                <span className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-accent text-accent-foreground">
                    <step.icon className="size-5" />
                  </span>
                  <span className="font-display text-sm text-sand">0{index + 1}</span>
                </span>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-primary-foreground/80">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page mt-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border bg-sand/40 px-6 py-10 md:flex-row md:items-center md:px-12">
          <div className="grid max-w-xl gap-2">
            <h2 className="font-display text-2xl font-semibold md:text-3xl">{t('agentsTitle')}</h2>
            <p className="text-muted-foreground">{t('agentsBody')}</p>
          </div>
          <Button size="lg" asChild>
            <Link href={{ pathname: '/register', query: { role: 'agent' } }}>{t('agentsCta')}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="grid gap-0.5 px-4 py-5 text-center md:py-6">
      <dt className="order-2 text-xs text-muted-foreground md:text-sm">{label}</dt>
      <dd className="order-1 font-display text-2xl font-semibold tabular-nums md:text-3xl">
        {value}
      </dd>
    </div>
  );
}

function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-1.5">
        <h2 className="font-display text-3xl font-semibold tracking-tight">{title}</h2>
        <p className="text-muted-foreground">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
