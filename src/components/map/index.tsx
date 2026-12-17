'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

// Leaflet touches `window` on import, so the maps only load in the browser.
const loading = () => <Skeleton className="size-full rounded-none" />;

export const ListingsMap = dynamic(() => import('./listings-map'), { ssr: false, loading });
export const LocationMap = dynamic(() => import('./location-map'), { ssr: false, loading });
