import { describe, expect, it } from 'vitest';
import { formatAed, formatCompactPrice, formatRelative, rentBreakdown } from './format';

describe('rentBreakdown', () => {
  it('splits annual rent into cheques and a monthly equivalent', () => {
    expect(rentBreakdown(120_000, 4)).toEqual({
      annual: 120_000,
      cheques: 4,
      perCheque: 30_000,
      monthly: 10_000,
    });
  });

  it('rounds uneven splits', () => {
    expect(rentBreakdown(100_000, 3).perCheque).toBe(33_333);
  });
});

describe('formatAed', () => {
  it('formats English amounts with Latin digits and no decimals', () => {
    const out = formatAed(85_000, 'en');
    expect(out).toMatch(/85,000/);
    expect(out).not.toMatch(/\./);
  });

  it('uses Arabic-Indic digits for Arabic', () => {
    expect(formatAed(85_000, 'ar')).toMatch(/[٠-٩]/);
  });
});

describe('formatCompactPrice', () => {
  it('produces short map-pin labels', () => {
    expect(formatCompactPrice(110_000, 'en')).toBe('110K');
  });
});

describe('formatRelative', () => {
  it('picks the largest fitting unit', () => {
    const now = Date.parse('2026-01-10T12:00:00Z');
    expect(formatRelative('2026-01-10T10:00:00Z', 'en', now)).toBe('2 hours ago');
    expect(formatRelative('2026-01-09T12:00:00Z', 'en', now)).toBe('yesterday');
  });
});
