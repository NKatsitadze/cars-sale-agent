import { CarFront, Cog, Fuel, Gauge, Palette, Wrench, type LucideIcon } from 'lucide-react';

import { type PublicListing } from '@/features/listings/types/listing';
import { cn } from '@/shared/lib/utils';

type CarSpecChipsProps = { car: PublicListing['car'] };

/** Key specs as small chips with icons: mileage, fuel, gearbox, engine, body and colour (whichever the seller gave). */
export const CarSpecChips = ({ car }: CarSpecChipsProps) => {
  const specs: Array<[LucideIcon, string, string | undefined]> = [
    [Gauge, 'Mileage', `${car.mileageKm.toLocaleString('en-US')} km`],
    [Fuel, 'Fuel', car.fuel],
    [Cog, 'Gearbox', car.gearbox],
    [Wrench, 'Engine', car.engine && `Engine ${car.engine}`],
    [CarFront, 'Body', car.bodyType],
    [Palette, 'Colour', car.color],
  ];

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Key specs">
      {specs
        .filter((spec): spec is [LucideIcon, string, string] => Boolean(spec[2]))
        .map(([Icon, label, value]) => (
          <li
            key={label}
            className={cn('flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-medium', label !== 'Mileage' && 'capitalize')}
          >
            <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">{label}: </span>
            {value}
          </li>
        ))}
    </ul>
  );
};
