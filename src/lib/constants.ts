// Domain constants mirrored from the API (this repo does not import from sakan-api).

export const AREAS = [
  {
    slug: 'dubai-marina',
    nameEn: 'Dubai Marina',
    nameAr: 'دبي مارينا',
    lat: 25.0805,
    lng: 55.1403,
  },
  {
    slug: 'downtown-dubai',
    nameEn: 'Downtown Dubai',
    nameAr: 'وسط مدينة دبي',
    lat: 25.1972,
    lng: 55.2744,
  },
  {
    slug: 'jumeirah-village-circle',
    nameEn: 'Jumeirah Village Circle',
    nameAr: 'قرية جميرا الدائرية',
    lat: 25.0587,
    lng: 55.2066,
  },
  {
    slug: 'business-bay',
    nameEn: 'Business Bay',
    nameAr: 'الخليج التجاري',
    lat: 25.185,
    lng: 55.265,
  },
  {
    slug: 'jumeirah-lakes-towers',
    nameEn: 'Jumeirah Lakes Towers',
    nameAr: 'أبراج بحيرات جميرا',
    lat: 25.0693,
    lng: 55.1413,
  },
  {
    slug: 'palm-jumeirah',
    nameEn: 'Palm Jumeirah',
    nameAr: 'نخلة جميرا',
    lat: 25.1124,
    lng: 55.139,
  },
  { slug: 'deira', nameEn: 'Deira', nameAr: 'ديرة', lat: 25.2711, lng: 55.3075 },
  { slug: 'al-barsha', nameEn: 'Al Barsha', nameAr: 'البرشاء', lat: 25.1137, lng: 55.2004 },
  {
    slug: 'dubai-hills-estate',
    nameEn: 'Dubai Hills Estate',
    nameAr: 'دبي هيلز استيت',
    lat: 25.1093,
    lng: 55.2397,
  },
  {
    slug: 'arabian-ranches',
    nameEn: 'Arabian Ranches',
    nameAr: 'المرابع العربية',
    lat: 25.0558,
    lng: 55.269,
  },
] as const;

export type AreaSlug = (typeof AREAS)[number]['slug'];
export const AREA_SLUGS = AREAS.map((area) => area.slug) as AreaSlug[];

export const findArea = (slug: string) => AREAS.find((area) => area.slug === slug);

export function areaName(slug: string, locale: string): string {
  const area = findArea(slug);
  if (!area) return slug;
  return locale === 'ar' ? area.nameAr : area.nameEn;
}

/** Downtown Dubai skyline at sunset (Unsplash; checked to return 200 image/jpeg). */
export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=2000&q=75';

export const DUBAI_CENTER = { lat: 25.15, lng: 55.23 } as const;

export const PROPERTY_TYPES = ['apartment', 'villa', 'townhouse', 'studio', 'penthouse'] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const CHEQUE_OPTIONS = [1, 2, 4, 6, 12] as const;

export const SORT_OPTIONS = ['newest', 'price_asc', 'price_desc', 'size_desc', 'popular'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const AMENITIES = [
  'pool',
  'private_pool',
  'gym',
  'balcony',
  'sea_view',
  'beach_access',
  'covered_parking',
  'concierge',
  'security',
  'maids_room',
  'study',
  'private_garden',
  'kids_play_area',
  'bbq_area',
  'pets_park',
  'built_in_wardrobes',
  'central_ac',
] as const;
export type Amenity = (typeof AMENITIES)[number];

/** Listings within this walking distance count as "near metro". */
export const NEAR_METRO_MAX_METRES = 800;

/** Current RTA station names and their Arabic names. */
export const METRO_STATIONS: Record<string, string> = {
  'Sobha Realty': 'شوبا ريالتي',
  DMCC: 'DMCC',
  'Burj Khalifa/Dubai Mall': 'برج خليفة/دبي مول',
  'Business Bay': 'الخليج التجاري',
  'Dubai Internet City': 'مدينة دبي للإنترنت',
  'Al Rigga': 'الرقة',
  Union: 'الاتحاد',
  'Mall of the Emirates': 'مول الإمارات',
};

export const stationName = (station: string, locale: string) =>
  locale === 'ar' ? (METRO_STATIONS[station] ?? station) : station;

export const DEMO_PASSWORD = 'Demo@123';
export const DEMO_ACCOUNTS = [
  { role: 'tenant', email: 'tenant@sakan.demo' },
  { role: 'agent', email: 'agent@sakan.demo' },
  { role: 'admin', email: 'admin@sakan.demo' },
] as const;
