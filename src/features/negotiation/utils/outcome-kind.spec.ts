import { describe, expect, it } from 'vitest';

import { outcomeKind } from './outcome-kind';

describe('outcomeKind', () => {
  it('turns an agreed deal into an offer once the seller only collects offers', () => {
    expect(outcomeKind({ kind: 'deal', price: 9_800 }, 'offers-only')).toBe('offer');
  });

  it("keeps the kind otherwise: an offer never becomes an agreed deal by the seller's edit", () => {
    expect(outcomeKind({ kind: 'deal', price: 9_800 }, 'inspection')).toBe('deal');
    expect(outcomeKind({ kind: 'offer', price: 9_100 }, 'inspection')).toBe('offer');
  });
});
