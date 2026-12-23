import { useId } from 'react';

import { CAR_SHAPES, WHEEL_X, WHEEL_Y } from '@/features/listings/constants/car-illustration';
import { bodyCategory } from '@/features/listings/utils/body-category';
import { carPaint } from '@/features/listings/utils/car-paint';
import { cn } from '@/shared/lib/utils';

type CarIllustrationProps = {
  bodyType?: string;
  color?: string;
  className?: string;
};

/**
 * A side view of the car in its colour, drawn for its body type. Photos are never stored, so this stands in for them.
 * Decorative: the car's name is always written next to it.
 */
export const CarIllustration = ({ bodyType, color, className }: CarIllustrationProps) => {
  const shape = CAR_SHAPES[bodyCategory(bodyType)];
  const paint = carPaint(color);
  // useId can contain characters that break url(#…), so keep letters, digits and dashes only.
  const glassId = `car-glass-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;

  return (
    <svg viewBox="0 0 240 100" aria-hidden="true" className={cn('w-full', className)}>
      <ellipse cx="120" cy="90" rx="104" ry="5" className="fill-foreground/10" />
      <path d={shape.body} fill={paint.fill} stroke={paint.stroke} strokeWidth="1.5" strokeLinejoin="round" />
      <clipPath id={glassId}>
        <path d={shape.glass} />
      </clipPath>
      <g clipPath={`url(#${glassId})`}>
        <path d={shape.glass} className="fill-slate-700/80" />
        <path d={shape.glass} transform="translate(0 -6)" className="fill-white/15" />
        {shape.pillars.map((pillarX) => (
          <rect key={pillarX} x={pillarX - 2} y="16" width="4" height="40" fill={paint.fill} />
        ))}
      </g>
      <rect x="214" y="55" width="9" height="5" rx="2.5" className="fill-amber-100" />
      <rect x="17" y="54" width="5" height="6" rx="1.5" className="fill-red-500" />
      {WHEEL_X.map((wheelX) => (
        <g key={wheelX}>
          <circle cx={wheelX} cy={WHEEL_Y} r="13" className="fill-slate-800" />
          <circle cx={wheelX} cy={WHEEL_Y} r="7" className="fill-slate-200" />
          <circle cx={wheelX} cy={WHEEL_Y} r="2.5" className="fill-slate-400" />
        </g>
      ))}
    </svg>
  );
};
