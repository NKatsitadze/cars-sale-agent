import { describe, expect, it } from 'vitest';

import { startNegotiation } from './start-negotiation';

describe('startNegotiation', () => {
  it('starts open at the asking price with no offers', () => {
    expect(startNegotiation(9_500)).toEqual({ currentPrice: 9_500, lastBuyerOffer: null, offersMade: 0, status: 'open' });
  });
});
