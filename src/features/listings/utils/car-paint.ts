import { CAR_PAINT_RULES, DEFAULT_CAR_PAINT } from '@/features/listings/constants/car-illustration';
import { type CarPaint } from '@/features/listings/types/car-illustration';

/** The paint for a free-text colour ("White", "თეთრი", "тёмно-синий"). Mint green when unknown or empty. */
export function carPaint(color: string | undefined): CarPaint {
  const text = (color ?? '').toLowerCase();
  if (!text) return DEFAULT_CAR_PAINT;
  return CAR_PAINT_RULES.find((rule) => rule.words.some((word) => text.includes(word)))?.paint ?? DEFAULT_CAR_PAINT;
}
