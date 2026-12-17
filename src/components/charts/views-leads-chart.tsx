'use client';

import { useLocale } from 'next-intl';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDate, formatNumber } from '@/lib/format';

export function ViewsLeadsChart({
  data,
  labels,
}: {
  data: { date: string; views: number; leads: number }[];
  labels: { views: string; leads: string };
}) {
  const locale = useLocale();
  const rtl = locale === 'ar';
  const day = (iso: string) =>
    formatDate(`${iso}T12:00:00+04:00`, locale, { day: 'numeric', month: 'short' });

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="views-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.25} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="leads-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="date"
          reversed={rtl}
          tickFormatter={day}
          tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
          tickLine={false}
          axisLine={false}
          minTickGap={24}
        />
        <YAxis
          orientation={rtl ? 'right' : 'left'}
          allowDecimals={false}
          width={36}
          tickFormatter={(value: number) => formatNumber(value, locale)}
          tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          labelFormatter={(value) => day(String(value))}
          formatter={(value, name) => [
            formatNumber(Number(value), locale),
            name === 'views' ? labels.views : labels.leads,
          ]}
          contentStyle={{
            borderRadius: 12,
            borderColor: 'var(--border)',
            background: 'var(--card)',
          }}
        />
        <Legend
          formatter={(value) => (value === 'views' ? labels.views : labels.leads)}
          iconType="circle"
        />
        <Area
          type="monotone"
          dataKey="views"
          stroke="var(--chart-1)"
          strokeWidth={2}
          fill="url(#views-fill)"
        />
        <Area
          type="monotone"
          dataKey="leads"
          stroke="var(--chart-2)"
          strokeWidth={2}
          fill="url(#leads-fill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
