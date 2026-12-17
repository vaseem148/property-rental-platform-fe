'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { NavKey } from './nav-links';

/** Underlined tab navigation for dashboard sections. */
export function SectionNav({ items }: { items: { key: NavKey; href: string; exact?: boolean }[] }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  return (
    <nav
      className="-mx-4 mb-8 [scrollbar-width:none] overflow-x-auto border-b px-4"
      aria-label="Section"
    >
      <ul className="flex gap-6">
        {items.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  '-mb-px inline-block border-b-2 py-3 text-sm whitespace-nowrap transition-colors',
                  active
                    ? 'border-primary font-medium text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {t(item.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
