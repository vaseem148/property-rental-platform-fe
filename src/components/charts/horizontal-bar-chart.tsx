'use client';

import { useLocale } from 'next-intl';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatNumber } from '@/lib/format';

/** Ranked bars with long category labels (listings, communities). */
export function HorizontalBarChart({
  data,
  valueLabel,
  formatValue,
  color = 'var(--chart-1)',
}: {
  data: { label: string; value: number }[];
  valueLabel: string;
  formatValue?: (value: number) => string;
  color?: string;
}) {
  const locale = useLocale();
  const rtl = locale === 'ar';
  const format = formatValue ?? ((value: number) => formatNumber(value, locale));
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 40)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 16, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" horizontal={false} />
        <XAxis
          type="number"
          reversed={rtl}
          tickFormatter={format}
          tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="label"
          orientation={rtl ? 'right' : 'left'}
          width={150}
          tick={{ fontSize: 12, fill: 'var(--foreground)' }}
          tickFormatter={(value: string) => (value.length > 22 ? `${value.slice(0, 21)}…` : value)}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: 'var(--secondary)' }}
          formatter={(value) => [format(Number(value)), valueLabel]}
          contentStyle={{
            borderRadius: 12,
            borderColor: 'var(--border)',
            background: 'var(--card)',
          }}
        />
        <Bar dataKey="value" fill={color} radius={4} barSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
