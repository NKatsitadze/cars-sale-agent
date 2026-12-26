import { ObjectId } from 'mongodb';
import { describe, expect, it } from 'vitest';

import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';

import { mustRestart } from './must-restart';

const USD = { currency: 'USD' as const };
const negotiation = (currentPrice: number, extra: Partial<StoredNegotiation> = {}) =>
  ({ state: { currentPrice, lastBuyerOffer: 9_000, offersMade: 2, status: 'open' }, outcome: null, dealId: null, ...extra }) as StoredNegotiation;
const now = (askingPrice: number, currency: 'USD' | 'GEL' = 'USD') => ({ askingPrice, currency });

describe('mustRestart', () => {
  it.each([
    { name: 'the price went up', stored: negotiation(9_800), current: now(11_000), expected: false },
    { name: 'nothing public changed', stored: negotiation(10_000), current: now(10_000), expected: false },
    { name: 'the new price is what this buyer is asked', stored: negotiation(9_800), current: now(9_800), expected: false },
    { name: 'the new price is still above what this buyer is asked', stored: negotiation(9_600), current: now(9_700), expected: false },
    { name: 'the new price is below what this buyer is asked', stored: negotiation(9_800), current: now(9_500), expected: true },
    { name: 'the currency changed', stored: negotiation(9_800), current: now(27_000, 'GEL'), expected: true },
    { name: 'they agreed more than the new price', stored: negotiation(9_900, { outcome: { kind: 'deal', price: 9_900 } }), current: now(9_500), expected: true },
    { name: 'they agreed a better price', stored: negotiation(9_900, { outcome: { kind: 'deal', price: 9_400 } }), current: now(9_500), expected: false },
    { name: 'their deal was already sent', stored: negotiation(9_900, { dealId: new ObjectId() }), current: now(5_000, 'GEL'), expected: false },
  ])('$name → $expected', ({ stored, current, expected }) => {
    expect(mustRestart(stored, USD, current)).toBe(expected);
  });
});
