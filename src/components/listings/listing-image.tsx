'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

export const PLACEHOLDER_IMAGE = '/placeholder-listing.svg';

/**
 * next/image with a graceful fallback. Unsplash photos go through the optimizer; agent uploads
 * are served by the API (via the /uploads rewrite) and skip it.
 */
export function ListingImage({
  src,
  alt,
  ...props
}: Omit<ImageProps, 'src'> & { src: string | null | undefined }) {
  const [failed, setFailed] = useState<string | null>(null);
  const resolved = !src || failed === src ? PLACEHOLDER_IMAGE : src;
  const unoptimized = !resolved.startsWith('https://images.unsplash.com/');

  return (
    <Image
      {...props}
      src={resolved}
      alt={alt}
      unoptimized={unoptimized}
      onError={() => setFailed(src ?? null)}
    />
  );
}
