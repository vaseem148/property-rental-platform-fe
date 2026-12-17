'use client';

import { HeartIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth/auth-provider';
import { useFavouriteIds, useToggleFavourite } from '@/lib/queries/favourites';
import { cn } from '@/lib/utils';

export function FavouriteButton({
  listingId,
  className,
}: {
  listingId: string;
  className?: string;
}) {
  const t = useTranslations('listing');
  const { status, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { data: ids } = useFavouriteIds();
  const toggle = useToggleFavourite();

  // Agents and admins don't keep favourites.
  if (user && user.role !== 'tenant') return null;
  const active = ids?.has(listingId) ?? false;

  const onClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (status !== 'authenticated') {
      router.push({ pathname: '/login', query: { next: pathname } });
      return;
    }
    toggle.mutate(
      { listingId, favourite: !active },
      { onSuccess: () => toast.success(active ? t('favouriteRemoved') : t('favouriteAdded')) },
    );
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? t('removeFavourite') : t('addFavourite')}
      className={cn(
        'grid size-9 cursor-pointer place-items-center rounded-full bg-card/90 shadow-sm backdrop-blur transition-transform hover:scale-105 focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:outline-none',
        className,
      )}
    >
      <HeartIcon
        className={cn(
          'size-[18px] transition-colors',
          active ? 'fill-destructive text-destructive' : 'text-primary',
        )}
      />
    </button>
  );
}
