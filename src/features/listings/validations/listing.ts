import { z } from 'zod';

import {
  CURRENCIES,
  DEAL_TYPES,
  FUEL_TYPES,
  GEARBOXES,
  MAX_FACTS,
  MAX_FLAWS,
  MAX_HIGHLIGHTS,
  MAX_PRICE,
  MAX_TOPIC_CHARS,
  MAX_VIEWING_SLOTS,
  MIN_CAR_YEAR,
  VIEWING_DAYS,
} from '@/features/listings/constants/listing-options';

const required = (max: number) => z.string().trim().min(1, 'Required').max(max, `At most ${max} characters`);
const optional = (max: number) => z.string().trim().max(max, `At most ${max} characters`);
const price = z.number('Enter a number').int('Whole amounts only').positive('Must be more than 0').max(MAX_PRICE);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM');

export const CarSchema = z.object({
  make: required(40),
  model: required(60),
  year: z.number('Enter a year').int().min(MIN_CAR_YEAR).max(new Date().getFullYear() + 1),
  mileageKm: z.number('Enter the mileage').int().min(0).max(2_000_000),
  fuel: z.enum(FUEL_TYPES),
  gearbox: z.enum(GEARBOXES),
  engine: optional(40),
  bodyType: optional(40),
  color: optional(40),
});

export const ViewingSlotSchema = z
  .object({ days: z.enum(VIEWING_DAYS), from: time, to: time })
  .refine((slot) => slot.from < slot.to, { message: 'End after the start', path: ['to'] });

const FactSchema = z.object({ topic: required(MAX_TOPIC_CHARS), detail: required(300) });

const ListingFieldsSchema = z.object({
  car: CarSchema,
  askingPrice: price,
  floorPrice: price,
  currency: z.enum(CURRENCIES),
  highlights: z.array(required(120)).max(MAX_HIGHLIGHTS),
  flaws: z.array(z.object({ description: required(200), location: required(100) })).max(MAX_FLAWS),
  facts: z.array(FactSchema).max(MAX_FACTS),
  style: z.enum(['firm', 'normal', 'eager']),
  dealType: z.enum(DEAL_TYPES),
  trades: z.object({ allowed: z.boolean(), rules: optional(300) }),
  viewing: z.array(ViewingSlotSchema).min(1, 'Add at least one time').max(MAX_VIEWING_SLOTS),
  meetingArea: required(80),
  originalListingUrl: z.union([z.url({ protocol: /^https?$/ }), z.literal('')]),
});

const minimumFits = (input: { askingPrice: number; floorPrice: number }) => input.floorPrice <= input.askingPrice;
const MINIMUM_TOO_HIGH = { message: "Your minimum can't be higher than the asking price", path: ['floorPrice'] };

/** Everything a seller confirms when publishing a car. The same schema checks the form and the request. */
export const CreateListingInputSchema = ListingFieldsSchema.refine(minimumFits, MINIMUM_TOO_HIGH);

/**
 * An edit of a published car: the same fields, the revision the seller was looking at, and on a fact that answers a
 * buyer's question, that question (so saving the answer takes it off the unanswered list).
 */
export const UpdateListingInputSchema = ListingFieldsSchema.extend({
  revision: z.number().int().min(0),
  facts: z.array(FactSchema.extend({ question: z.string().max(300).optional() })).max(MAX_FACTS),
}).refine(minimumFits, MINIMUM_TOO_HIGH);

export type CreateListingInputType = z.infer<typeof CreateListingInputSchema>;
export type UpdateListingInputType = z.infer<typeof UpdateListingInputSchema>;
