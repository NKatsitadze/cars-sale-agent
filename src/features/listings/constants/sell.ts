import { type FieldPath } from 'react-hook-form';

import { type CreateListingInputType } from '@/features/listings/validations/listing';

export const SELL_STEPS = ['Your listing', 'Car details', 'Price & rules', 'Review'] as const;

/** The fields each step checks before moving on (step 1 has no form fields). */
export const SELL_STEP_FIELDS: ReadonlyArray<ReadonlyArray<FieldPath<CreateListingInputType>>> = [
  [],
  ['car', 'highlights', 'flaws', 'facts'],
  ['askingPrice', 'floorPrice', 'currency', 'style', 'dealType', 'trades', 'viewing', 'meetingArea', 'originalListingUrl'],
  [],
];

export const EMPTY_LISTING: Partial<CreateListingInputType> = {
  car: { make: '', model: '', engine: '', bodyType: '', color: '' } as CreateListingInputType['car'],
  currency: 'USD',
  highlights: [],
  flaws: [],
  facts: [],
  style: 'normal',
  dealType: 'inspection',
  trades: { allowed: false, rules: '' },
  viewing: [{ days: 'weekends', from: '11:00', to: '18:00' }],
  meetingArea: '',
  originalListingUrl: '',
};

/** Body types for the seller's form. Stored as the car's free-text body type; it also picks the car's picture. */
export const BODY_TYPE_OPTIONS = [
  { value: 'Sedan', label: 'Sedan' },
  { value: 'Hatchback', label: 'Hatchback' },
  { value: 'SUV', label: 'SUV' },
  { value: 'Wagon', label: 'Wagon' },
  { value: 'Minivan', label: 'Minivan' },
  { value: 'Pickup', label: 'Pickup' },
  { value: 'Coupe', label: 'Coupe' },
  { value: 'Other', label: 'Other' },
] as const;

export const FUEL_OPTIONS = [
  { value: 'petrol', label: 'Petrol' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'plug-in hybrid', label: 'Plug-in hybrid' },
  { value: 'electric', label: 'Electric' },
  { value: 'lpg', label: 'LPG' },
  { value: 'other', label: 'Other' },
] as const;

export const GEARBOX_OPTIONS = [
  { value: 'automatic', label: 'Automatic' },
  { value: 'manual', label: 'Manual' },
] as const;

export const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD $' },
  { value: 'GEL', label: 'GEL ₾' },
  { value: 'EUR', label: 'EUR €' },
] as const;

export const VIEWING_DAY_OPTIONS = [
  { value: 'every-day', label: 'Every day' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekends', label: 'Weekends' },
] as const;

export const STYLE_OPTIONS = [
  { value: 'firm', title: 'Firm', description: 'Holds the price. Only small steps for serious buyers.' },
  { value: 'normal', title: 'Normal', description: 'Holds the price, gives a little to buyers who move up.' },
  { value: 'eager', title: 'Eager to sell', description: 'Still holds against lowballers, but meets serious buyers sooner.' },
] as const;

export const DEAL_TYPE_OPTIONS = [
  {
    value: 'inspection',
    title: 'Agree a price, subject to viewing',
    description: 'The buyer accepts your listed flaws in writing. At the viewing, only new problems can change the price.',
  },
  { value: 'offers-only', title: 'Only collect offers', description: 'The agent never agrees a price. You get the serious offers and decide.' },
] as const;
