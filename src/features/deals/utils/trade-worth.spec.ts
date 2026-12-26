import { describe, expect, it } from 'vitest';

import { tradeWorth } from './trade-worth';

describe('tradeWorth', () => {
  it.each([
    { trade: { item: 'car', itemValue: 7_000, cashFromBuyer: 2_000, cashFromSeller: 0 }, worth: 9_000 },
    { trade: { item: 'car', itemValue: 9_500, cashFromBuyer: 0, cashFromSeller: 1_000 }, worth: 8_500 },
    { trade: { item: 'an older record without a value', cashFromBuyer: 500, cashFromSeller: 0 }, worth: 500 },
  ])('adds up $trade.item to $worth', ({ trade, worth }) => expect(tradeWorth(trade)).toBe(worth));
});
