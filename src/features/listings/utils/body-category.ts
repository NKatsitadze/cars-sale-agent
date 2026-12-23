import { CAR_CATEGORY_WORDS } from '@/features/listings/constants/car-illustration';
import { type CarCategory } from '@/features/listings/types/car-illustration';

/** Which shape to draw for a free-text body type ("Hatchback", "хэтчбек", "SUV / crossover"). Sedan when unknown. */
export function bodyCategory(bodyType: string | undefined): CarCategory {
  const text = (bodyType ?? '').toLowerCase();
  if (!text) return 'sedan';
  return CAR_CATEGORY_WORDS.find(([, words]) => words.some((word) => text.includes(word)))?.[0] ?? 'sedan';
}
