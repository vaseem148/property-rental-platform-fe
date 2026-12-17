'use client';

import { ImagePlusIcon, StarIcon, XIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type ChangeEvent, type FormEvent, type ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { ListingImage } from '@/components/listings/listing-image';
import { LocationMap } from '@/components/map';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { ToggleChip } from '@/components/ui/toggle-chip';
import { useRouter } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import type { ListingInput } from '@/lib/api/types';
import {
  AMENITIES,
  type Amenity,
  AREAS,
  type AreaSlug,
  areaName,
  CHEQUE_OPTIONS,
  findArea,
  METRO_STATIONS,
  PROPERTY_TYPES,
  stationName,
} from '@/lib/constants';
import { useSaveListing, useUploadImages } from '@/lib/queries/agent';

export const EMPTY_LISTING: ListingInput = {
  titleEn: '',
  titleAr: '',
  descriptionEn: '',
  descriptionAr: '',
  type: 'apartment',
  bedrooms: 1,
  bathrooms: 1,
  sizeSqft: 750,
  annualRent: 85_000,
  cheques: 4,
  furnished: false,
  petsAllowed: false,
  amenities: [],
  area: 'dubai-marina',
  lat: AREAS[0].lat,
  lng: AREAS[0].lng,
  metroStation: null,
  metroDistanceM: null,
  images: [],
};

export function ListingForm({
  listingId,
  initial = EMPTY_LISTING,
}: {
  listingId?: string;
  initial?: ListingInput;
}) {
  const t = useTranslations('agent.form');
  const tl = useTranslations('listing');
  const tc = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const save = useSaveListing(listingId);
  const upload = useUploadImages();
  const [values, setValues] = useState<ListingInput>(initial);
  const [errors, setErrors] = useState<string[]>([]);

  const set = <K extends keyof ListingInput>(key: K, value: ListingInput[K]) =>
    setValues((current) => ({ ...current, [key]: value }));
  const text =
    (key: 'titleEn' | 'titleAr' | 'descriptionEn' | 'descriptionAr') =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(key, event.target.value);
  const number =
    (key: 'bedrooms' | 'bathrooms' | 'sizeSqft' | 'annualRent') =>
    (event: ChangeEvent<HTMLInputElement>) =>
      set(key, Number(event.target.value));

  const changeArea = (slug: AreaSlug) => {
    const area = findArea(slug);
    setValues((current) => ({
      ...current,
      area: slug,
      ...(area ? { lat: area.lat, lng: area.lng } : {}),
    }));
  };

  const toggleAmenity = (amenity: Amenity, on: boolean) =>
    set(
      'amenities',
      on ? [...values.amenities, amenity] : values.amenities.filter((item) => item !== amenity),
    );

  const onFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, 8);
    event.target.value = '';
    if (files.length === 0) return;
    upload.mutate(files, {
      onSuccess: ({ urls }) =>
        setValues((current) => ({ ...current, images: [...current.images, ...urls].slice(0, 12) })),
      onError: (error) => toast.error(error instanceof ApiError ? error.message : tc('errorTitle')),
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (values.images.length === 0) {
      setErrors([t('noPhotos')]);
      return;
    }
    setErrors([]);
    save.mutate(values, {
      onSuccess: () => {
        toast.success(listingId ? t('updated') : t('created'));
        router.push('/agent/listings');
      },
      onError: (error) => {
        setErrors(
          error instanceof ApiError && error.details.length
            ? error.details
            : [error instanceof ApiError ? error.message : t('invalid')],
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  };

  return (
    <form onSubmit={submit} className="grid gap-8">
      {errors.length > 0 && (
        <ul
          role="alert"
          className="grid gap-1 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}

      <Section title={t('basics')}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t('titleEn')} htmlFor="titleEn">
            <Input
              id="titleEn"
              dir="ltr"
              required
              minLength={8}
              maxLength={160}
              value={values.titleEn}
              onChange={text('titleEn')}
            />
          </Field>
          <Field label={t('titleAr')} htmlFor="titleAr">
            <Input
              id="titleAr"
              dir="rtl"
              lang="ar"
              required
              minLength={4}
              maxLength={160}
              value={values.titleAr}
              onChange={text('titleAr')}
            />
          </Field>
          <Field label={t('descriptionEn')} htmlFor="descriptionEn">
            <Textarea
              id="descriptionEn"
              dir="ltr"
              rows={6}
              required
              minLength={40}
              maxLength={5000}
              value={values.descriptionEn}
              onChange={text('descriptionEn')}
            />
          </Field>
          <Field label={t('descriptionAr')} htmlFor="descriptionAr">
            <Textarea
              id="descriptionAr"
              dir="rtl"
              lang="ar"
              rows={6}
              required
              minLength={20}
              maxLength={5000}
              value={values.descriptionAr}
              onChange={text('descriptionAr')}
            />
          </Field>
        </div>
      </Section>

      <Section title={t('details')}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={t('type')} htmlFor="type">
            <NativeSelect
              id="type"
              value={values.type}
              onChange={(event) => set('type', event.target.value as ListingInput['type'])}
            >
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {tl(`types.${type}`)}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label={t('bedrooms')} htmlFor="bedrooms">
            <Input
              id="bedrooms"
              type="number"
              min={0}
              max={10}
              required
              value={values.bedrooms}
              onChange={number('bedrooms')}
            />
          </Field>
          <Field label={t('bathrooms')} htmlFor="bathrooms">
            <Input
              id="bathrooms"
              type="number"
              min={1}
              max={12}
              required
              value={values.bathrooms}
              onChange={number('bathrooms')}
            />
          </Field>
          <Field label={t('size')} htmlFor="size">
            <Input
              id="size"
              type="number"
              min={150}
              max={50000}
              required
              value={values.sizeSqft}
              onChange={number('sizeSqft')}
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <ToggleChip pressed={values.furnished} onPressedChange={(on) => set('furnished', on)}>
            {t('furnished')}
          </ToggleChip>
          <ToggleChip pressed={values.petsAllowed} onPressedChange={(on) => set('petsAllowed', on)}>
            {t('pets')}
          </ToggleChip>
        </div>
      </Section>

      <Section title={t('rent')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('annualRent')} htmlFor="annualRent">
            <Input
              id="annualRent"
              type="number"
              min={10000}
              step={500}
              required
              value={values.annualRent}
              onChange={number('annualRent')}
            />
          </Field>
          <Field label={t('cheques')} htmlFor="cheques">
            <NativeSelect
              id="cheques"
              value={values.cheques}
              onChange={(event) => set('cheques', Number(event.target.value))}
            >
              {CHEQUE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {tl('cheques', { count: option })}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
      </Section>

      <Section title={t('location')}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t('area')} htmlFor="area">
            <NativeSelect
              id="area"
              value={values.area}
              onChange={(event) => changeArea(event.target.value as AreaSlug)}
            >
              {AREAS.map((area) => (
                <option key={area.slug} value={area.slug}>
                  {areaName(area.slug, locale)}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label={t('metroStation')} htmlFor="metroStation">
            <NativeSelect
              id="metroStation"
              value={values.metroStation ?? ''}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  metroStation: event.target.value || null,
                  metroDistanceM: event.target.value ? (current.metroDistanceM ?? 500) : null,
                }))
              }
            >
              <option value="">{t('noMetro')}</option>
              {Object.keys(METRO_STATIONS).map((station) => (
                <option key={station} value={station}>
                  {stationName(station, locale)}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label={t('metroDistance')} htmlFor="metroDistance">
            <Input
              id="metroDistance"
              type="number"
              min={0}
              max={20000}
              disabled={!values.metroStation}
              value={values.metroDistanceM ?? ''}
              onChange={(event) =>
                set('metroDistanceM', event.target.value === '' ? null : Number(event.target.value))
              }
            />
          </Field>
        </div>
        <div className="grid gap-2">
          <div className="h-72 overflow-hidden rounded-xl border">
            <LocationMap
              lat={values.lat}
              lng={values.lng}
              zoom={14}
              onPick={(lat, lng) => setValues((current) => ({ ...current, lat, lng }))}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {t('mapHint')} ({values.lat.toFixed(4)}, {values.lng.toFixed(4)})
          </p>
        </div>
      </Section>

      <Section title={t('photos')} hint={t('photosHint')}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {values.images.map((src, index) => (
            <li
              key={src}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl border bg-secondary"
            >
              <ListingImage src={src} alt="" fill sizes="200px" className="object-cover" />
              {index === 0 && (
                <span className="absolute start-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[11px] text-primary-foreground">
                  ★
                </span>
              )}
              <div className="absolute end-2 top-2 flex gap-1">
                {index > 0 && (
                  <button
                    type="button"
                    aria-label={t('makeCover')}
                    onClick={() =>
                      set('images', [src, ...values.images.filter((image) => image !== src)])
                    }
                    className="grid size-7 cursor-pointer place-items-center rounded-full bg-card/90 shadow"
                  >
                    <StarIcon className="size-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={t('removePhoto')}
                  onClick={() =>
                    set(
                      'images',
                      values.images.filter((image) => image !== src),
                    )
                  }
                  className="grid size-7 cursor-pointer place-items-center rounded-full bg-card/90 shadow"
                >
                  <XIcon className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
          <li>
            <label className="grid aspect-[4/3] cursor-pointer place-items-center rounded-xl border border-dashed bg-card text-sm text-muted-foreground transition-colors hover:bg-secondary">
              <span className="grid place-items-center gap-1.5">
                <ImagePlusIcon className="size-5" />
                {upload.isPending ? t('uploading') : t('upload')}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                disabled={upload.isPending}
                onChange={onFiles}
              />
            </label>
          </li>
        </ul>
      </Section>

      <Section title={t('amenities')}>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map((amenity) => (
            <ToggleChip
              key={amenity}
              pressed={values.amenities.includes(amenity)}
              onPressedChange={(on) => toggleAmenity(amenity, on)}
            >
              {tl(`amenity.${amenity}`)}
            </ToggleChip>
          ))}
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t bg-background/95 px-4 py-4 backdrop-blur">
        <Button type="button" variant="outline" onClick={() => router.push('/agent/listings')}>
          {tc('cancel')}
        </Button>
        <Button type="submit" disabled={save.isPending || upload.isPending}>
          {save.isPending ? tc('saving') : listingId ? t('update') : t('create')}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-4 rounded-2xl border bg-card p-5 md:p-6">
      <legend className="sr-only">{title}</legend>
      <div className="grid gap-1">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </fieldset>
  );
}
