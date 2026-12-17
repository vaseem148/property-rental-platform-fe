'use client';

import { ImagesIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ListingImage } from './listing-image';

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const t = useTranslations('listing');
  const tc = useTranslations('common');
  const [cover, ...rest] = images.length > 0 ? images : [''];
  const side = rest.slice(0, 4);

  return (
    <Dialog>
      <div className="relative">
        {/* Mobile: swipeable strip */}
        <div className="-mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-2 overflow-x-auto px-4 sm:hidden">
          {images.map((src, index) => (
            <div
              key={src + index}
              className="relative aspect-[4/3] w-[88%] shrink-0 snap-center overflow-hidden rounded-xl"
            >
              <ListingImage
                src={src}
                alt={`${title} (${index + 1})`}
                fill
                priority={index === 0}
                sizes="90vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {/* Desktop: editorial grid */}
        <div className="hidden h-[460px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl sm:grid">
          <div
            className={
              side.length ? 'relative col-span-2 row-span-2' : 'relative col-span-4 row-span-2'
            }
          >
            <ListingImage
              src={cover}
              alt={title}
              fill
              priority
              sizes="(min-width: 1024px) 640px, 100vw"
              className="object-cover"
            />
          </div>
          {side.map((src, index) => (
            <div
              key={src + index}
              className={side.length < 3 ? 'relative col-span-2 row-span-1' : 'relative'}
            >
              <ListingImage
                src={src}
                alt={`${title} (${index + 2})`}
                fill
                sizes="320px"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {images.length > 1 && (
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="absolute end-4 bottom-4 hidden shadow-md sm:inline-flex"
            >
              <ImagesIcon />
              {t('showAllPhotos')}
            </Button>
          </DialogTrigger>
        )}
      </div>

      <DialogContent className="max-w-4xl" closeLabel={tc('close')}>
        <DialogTitle>{t('photos', { count: images.length })}</DialogTitle>
        <div className="grid gap-3">
          {images.map((src, index) => (
            <div
              key={src + index}
              className="relative aspect-[3/2] overflow-hidden rounded-xl bg-secondary"
            >
              <ListingImage
                src={src}
                alt={`${title} (${index + 1})`}
                fill
                sizes="(min-width: 896px) 850px, 100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
