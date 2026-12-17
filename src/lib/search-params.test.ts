import { describe, expect, it } from 'vitest';
import { compact, hasFilters, parseFilters, toSearchParams } from './search-params';

describe('parseFilters', () => {
  it('keeps valid values and coerces types', () => {
    const params = new URLSearchParams(
      'area=dubai-marina&type=apartment&bedrooms=2&maxPrice=150000&furnished=true',
    );
    expect(parseFilters(params)).toEqual({
      area: 'dubai-marina',
      type: 'apartment',
      bedrooms: 2,
      maxPrice: 150_000,
      furnished: true,
    });
  });

  it('silently drops invalid values', () => {
    const params = new URLSearchParams('area=atlantis&bedrooms=2.5&maxPrice=-1&furnished=yes');
    expect(parseFilters(params)).toEqual({});
  });
});

describe('toSearchParams', () => {
  it('round-trips through parseFilters in a stable key order', () => {
    const filters = { nearMetro: true, area: 'downtown-dubai', minPrice: 50_000 } as const;
    const params = toSearchParams(filters, { page: 2, q: '' });
    expect(params.toString()).toBe('area=downtown-dubai&minPrice=50000&nearMetro=true&page=2');
    expect(parseFilters(params)).toEqual(filters);
  });
});

describe('helpers', () => {
  it('compact removes undefined and null', () => {
    expect(compact({ a: 1, b: undefined, c: null })).toEqual({ a: 1 });
  });

  it('hasFilters detects any active filter', () => {
    expect(hasFilters({})).toBe(false);
    expect(hasFilters({ petsAllowed: false })).toBe(true);
  });
});
