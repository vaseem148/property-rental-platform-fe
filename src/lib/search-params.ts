import {
  AREA_SLUGS,
  type AreaSlug,
  PROPERTY_TYPES,
  type PropertyType,
  SORT_OPTIONS,
  type SortOption,
} from './constants';
import type { ListingFilters } from './api/types';

/** Order matters: it is the order chips are shown and URLs are written in. */
export const FILTER_KEYS = [
  'area',
  'type',
  'bedrooms',
  'minBedrooms',
  'minPrice',
  'maxPrice',
  'furnished',
  'petsAllowed',
  'nearMetro',
  'sort',
] as const satisfies readonly (keyof ListingFilters)[];
export type FilterKey = (typeof FILTER_KEYS)[number];

type ParamSource = { get(name: string): string | null };

const int = (value: string | null, min: number, max: number) => {
  if (value === null || value.trim() === '') return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : undefined;
};
const bool = (value: string | null) =>
  value === 'true' ? true : value === 'false' ? false : undefined;
const oneOf = <T extends string>(value: string | null, options: readonly T[]) =>
  options.includes(value as T) ? (value as T) : undefined;

/** Reads filters from a URL, silently dropping anything invalid. */
export function parseFilters(params: ParamSource): ListingFilters {
  const filters: ListingFilters = {
    area: oneOf<AreaSlug>(params.get('area'), AREA_SLUGS),
    type: oneOf<PropertyType>(params.get('type'), PROPERTY_TYPES),
    bedrooms: int(params.get('bedrooms'), 0, 10),
    minBedrooms: int(params.get('minBedrooms'), 0, 10),
    minPrice: int(params.get('minPrice'), 0, 100_000_000),
    maxPrice: int(params.get('maxPrice'), 0, 100_000_000),
    furnished: bool(params.get('furnished')),
    petsAllowed: bool(params.get('petsAllowed')),
    nearMetro: bool(params.get('nearMetro')),
    sort: oneOf<SortOption>(params.get('sort'), SORT_OPTIONS),
  };
  return compact(filters);
}

export function toSearchParams(
  filters: ListingFilters,
  extra: Record<string, string | number | undefined> = {},
) {
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = filters[key];
    if (value !== undefined && value !== null) params.set(key, String(value));
  }
  for (const [key, value] of Object.entries(extra)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  return params;
}

/** Removes undefined/null entries so objects compare and serialise cleanly. */
export function compact<T extends object>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined && entry !== null),
  ) as T;
}

export const hasFilters = (filters: ListingFilters) =>
  FILTER_KEYS.some((key) => filters[key] !== undefined);
