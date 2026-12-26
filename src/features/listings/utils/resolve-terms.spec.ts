import { describe, expect, it } from 'vitest';

import { type ListingFloorDocument } from '@/features/listings/types/listing';

import { resolveTerms } from './resolve-terms';

const listing = { askingPrice: 10_000, currency: 'USD' as const };
const neverEdited = { floorPrice: 9_000 } as ListingFloorDocument;
const edited = {
  terms: [
    { id: 'original', askingPrice: 11_000, floorPrice: 10_500, currency: 'USD' },
    { id: 't1', askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' },
  ],
} as ListingFloorDocument;

describe('resolveTerms', () => {
  it.each([undefined, null])('uses the published price for a car that was never edited (version %s)', (termsId) => {
    expect(resolveTerms(neverEdited, listing, termsId)).toEqual({ askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' });
  });

  it.each([undefined, null])('finds the original terms of an edited car, not its current price (version %s)', (termsId) => {
    expect(resolveTerms(edited, listing, termsId)).toEqual({ askingPrice: 11_000, floorPrice: 10_500, currency: 'USD' });
  });

  it('finds a later version by its id', () => {
    expect(resolveTerms(edited, listing, 't1')).toEqual({ askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' });
  });

  it.each([
    { name: 'no record', floor: null, termsId: null },
    { name: 'an unknown version', floor: edited, termsId: 'gone' },
    { name: 'a version on a car without versions', floor: neverEdited, termsId: 't1' },
    { name: 'a record without a minimum', floor: {} as ListingFloorDocument, termsId: null },
  ])('never guesses: $name gives null', ({ floor, termsId }) => {
    expect(resolveTerms(floor, listing, termsId)).toBeNull();
  });
});
