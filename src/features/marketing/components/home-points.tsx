import { BellRing, Bot, Clock, LockKeyhole, Smartphone, TriangleAlert, Wallet, type LucideIcon } from 'lucide-react';

import { type HomePoint } from '@/features/marketing/types/home';
import { cn } from '@/shared/lib/utils';

const POINT_ICON: Record<HomePoint['icon'], LucideIcon> = {
  clock: Clock,
  lock: LockKeyhole,
  bell: BellRing,
  bot: Bot,
  wallet: Wallet,
  phone: Smartphone,
  flaws: TriangleAlert,
};

type HomePointsProps = { points: HomePoint[]; className?: string };

/** A grid of short promises, each with an icon. */
export const HomePoints = ({ points, className }: HomePointsProps) => (
  <ul className={cn('grid gap-4', className)}>
    {points.map((point) => {
      const Icon = POINT_ICON[point.icon];
      return (
        <li key={point.title} className="flex gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-card">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="font-bold">{point.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{point.description}</p>
          </div>
        </li>
      );
    })}
  </ul>
);
