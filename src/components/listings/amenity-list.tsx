import {
  BabyIcon,
  BriefcaseIcon,
  CarIcon,
  ConciergeBellIcon,
  DumbbellIcon,
  FenceIcon,
  FlameIcon,
  type LucideIcon,
  PawPrintIcon,
  ShieldCheckIcon,
  ShirtIcon,
  SnowflakeIcon,
  SunIcon,
  TreesIcon,
  UmbrellaIcon,
  WavesIcon,
  BedSingleIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Amenity } from '@/lib/constants';

const ICONS: Record<Amenity, LucideIcon> = {
  pool: WavesIcon,
  private_pool: WavesIcon,
  gym: DumbbellIcon,
  balcony: SunIcon,
  sea_view: UmbrellaIcon,
  beach_access: UmbrellaIcon,
  covered_parking: CarIcon,
  concierge: ConciergeBellIcon,
  security: ShieldCheckIcon,
  maids_room: BedSingleIcon,
  study: BriefcaseIcon,
  private_garden: TreesIcon,
  kids_play_area: BabyIcon,
  bbq_area: FlameIcon,
  pets_park: PawPrintIcon,
  built_in_wardrobes: ShirtIcon,
  central_ac: SnowflakeIcon,
};

export function AmenityList({ amenities }: { amenities: Amenity[] }) {
  const t = useTranslations('listing.amenity');
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
      {amenities.map((amenity) => {
        const Icon = ICONS[amenity] ?? FenceIcon;
        return (
          <li key={amenity} className="flex items-center gap-2.5 text-sm">
            <Icon className="size-4 shrink-0 text-gold" />
            {t(amenity)}
          </li>
        );
      })}
    </ul>
  );
}
