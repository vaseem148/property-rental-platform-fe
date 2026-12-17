'use client';

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/lib/format';

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const t = useTranslations('common');
  const locale = useLocale();
  if (totalPages <= 1) return null;
  return (
    <nav className="flex items-center justify-between gap-4" aria-label="Pagination">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeftIcon className="rtl:rotate-180" />
        {t('previous')}
      </Button>
      <span className="text-sm text-muted-foreground tabular-nums">
        {t('page', { page: formatNumber(page, locale), total: formatNumber(totalPages, locale) })}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {t('next')}
        <ChevronRightIcon className="rtl:rotate-180" />
      </Button>
    </nav>
  );
}
