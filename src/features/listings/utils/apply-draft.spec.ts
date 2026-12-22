import { describe, expect, it } from 'vitest';

import { type ListingDraftType } from '@/features/listings/validations/listing-draft';

import { applyDraft } from './apply-draft';

const DRAFT: ListingDraftType = {
  make: 'Toyota', model: 'Corolla', year: null, mileageKm: 210_000, fuel: 'petrol', gearbox: 'automatic', engine: null, bodyType: null,
  color: null, askingPrice: 4_500.4, currency: 'usd', highlights: ['Timing belt changed in 2025'],
  flaws: [{ description: 'Cracked bumper', location: 'front bumper, right side', source: 'photo' }],
  facts: [{ topic: 'Owners', detail: 'Two' }], unclear: ['Possible dent'],
};

describe('applyDraft', () => {
  it('copies known values, keeps unknown ones empty (never guessed), and drops the flaw source', () => {
    expect(applyDraft(DRAFT)).toEqual({
      car: { make: 'Toyota', model: 'Corolla', year: undefined, mileageKm: 210_000, fuel: 'petrol', gearbox: 'automatic', engine: '', bodyType: '', color: '' },
      highlights: ['Timing belt changed in 2025'],
      flaws: [{ description: 'Cracked bumper', location: 'front bumper, right side' }],
      facts: [{ topic: 'Owners', detail: 'Two' }],
      askingPrice: 4_500,
      currency: 'USD',
    });
  });

  it('leaves the price and currency alone when the listing has none, or an unsupported currency', () => {
    const values = applyDraft({ ...DRAFT, askingPrice: null, currency: 'RUB', make: null });

    expect(values).not.toHaveProperty('askingPrice');
    expect(values).not.toHaveProperty('currency');
    expect(values.car.make).toBe('');
  });
});
