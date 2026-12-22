import { z } from 'zod';

const nullableNumber = z.number().nullable();
const nullableString = z.string().nullable();

/**
 * What the model returns from the seller's listing text and photos: a draft the seller confirms field by field.
 * `null` means "not stated or not visible" — never a guess.
 */
export const ListingDraftSchema = z.object({
  make: nullableString,
  model: nullableString,
  year: nullableNumber,
  mileageKm: nullableNumber,
  fuel: z.enum(['petrol', 'diesel', 'hybrid', 'plug-in hybrid', 'electric', 'lpg', 'other']).nullable(),
  gearbox: z.enum(['manual', 'automatic']).nullable(),
  engine: nullableString,
  bodyType: nullableString,
  color: nullableString,
  askingPrice: nullableNumber,
  currency: nullableString,
  highlights: z.array(z.string()),
  flaws: z.array(z.object({ description: z.string(), location: z.string(), source: z.enum(['photo', 'text', 'both']) })),
  facts: z.array(z.object({ topic: z.string(), detail: z.string() })),
  unclear: z.array(z.string()),
});

export type ListingDraftType = z.infer<typeof ListingDraftSchema>;
