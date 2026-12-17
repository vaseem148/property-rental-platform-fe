'use client';

import { SearchIcon, SparklesIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export function AiSearchBar({
  initialQuery = '',
  size = 'default',
  onSearch,
  className,
}: {
  initialQuery?: string;
  size?: 'default' | 'hero';
  /** Overrides navigation (the search page updates its own URL). */
  onSearch?: (query: string) => void;
  className?: string;
}) {
  const t = useTranslations('search');
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    if (onSearch) onSearch(trimmed);
    else router.push({ pathname: '/search', query: { q: trimmed } });
  };

  const hero = size === 'hero';
  return (
    <form
      role="search"
      onSubmit={submit}
      className={cn(
        'flex items-center gap-2 rounded-full border bg-card p-1.5 shadow-sm transition-shadow focus-within:shadow-md focus-within:ring-[3px] focus-within:ring-ring/30',
        hero && 'p-2 shadow-lg',
        className,
      )}
    >
      <SparklesIcon
        className={cn('ms-3 shrink-0 text-gold', hero ? 'size-5' : 'size-4')}
        aria-hidden
      />
      <label htmlFor={`ai-search-${size}`} className="sr-only">
        {t('submit')}
      </label>
      <input
        id={`ai-search-${size}`}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('placeholder')}
        maxLength={300}
        autoComplete="off"
        className={cn(
          'min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/80',
          hero ? 'h-12 text-base md:text-lg' : 'h-10 text-sm',
        )}
      />
      <Button type="submit" size={hero ? 'lg' : 'default'} className="shrink-0">
        <SearchIcon />
        <span className="max-sm:sr-only">{t('submit')}</span>
      </Button>
    </form>
  );
}
