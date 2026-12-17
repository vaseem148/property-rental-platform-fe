import { useLocale, useTranslations } from 'next-intl';
import { formatAed, rentBreakdown } from '@/lib/format';

export function RentBreakdown({ annualRent, cheques }: { annualRent: number; cheques: number }) {
  const t = useTranslations('listing');
  const locale = useLocale();
  const rent = rentBreakdown(annualRent, cheques);
  return (
    <div className="grid gap-4">
      <div>
        <p className="text-sm text-muted-foreground">{t('annualRent')}</p>
        <p className="font-display text-3xl font-semibold tabular-nums">
          {formatAed(rent.annual, locale)}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-secondary/70 p-3">
          <dt className="text-muted-foreground">{t('perCheque')}</dt>
          <dd className="mt-0.5 font-semibold tabular-nums">{formatAed(rent.perCheque, locale)}</dd>
          <dd className="text-xs text-muted-foreground">
            × {t('cheques', { count: rent.cheques })}
          </dd>
        </div>
        <div className="rounded-lg bg-secondary/70 p-3">
          <dt className="text-muted-foreground">{t('monthly')}</dt>
          <dd className="mt-0.5 font-semibold tabular-nums">{formatAed(rent.monthly, locale)}</dd>
        </div>
      </dl>
      <p className="text-xs text-muted-foreground">{t('chequesNote')}</p>
    </div>
  );
}
