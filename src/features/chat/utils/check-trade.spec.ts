import { describe, expect, it } from 'vitest';

import { checkTrade } from './check-trade';

const listing = { trades: { allowed: true, rules: 'Only cars' }, askingPrice: 10_000, currency: 'USD' as const };
const offer = {
  item: 'Honda Fit 2012, 150,000 km, good condition', item_value: 7_500, cash_from_buyer: 2_000, cash_from_seller: 0, currency: 'USD' as const,
  viewing_time: 'Sat 11:00',
};

describe('checkTrade', () => {
  it('lets a detailed, sensible offer go on to the trade check', () => {
    expect(checkTrade(listing, offer)).toBeNull();
    expect(checkTrade(listing, { ...offer, cash_from_buyer: 0, cash_from_seller: 1_500 })).toBeNull();
  });

  it.each([
    { name: 'a seller who takes no trades', car: { ...listing, trades: { allowed: false, rules: '' } }, trade: offer, result: 'trades_not_accepted' },
    { name: 'a vague item', car: listing, trade: { ...offer, item: 'a car' }, result: 'needs_details' },
    { name: 'an item with no value given', car: listing, trade: { ...offer, item_value: 0 }, result: 'needs_details' },
    { name: 'an item that is really an amount of money', car: listing, trade: { ...offer, item: '7,000 USD in cash' }, result: 'needs_details' },
    { name: 'amounts in another currency', car: listing, trade: { ...offer, currency: 'GEL' as const }, result: 'wrong_currency' },
    { name: 'an offer hidden in the viewing time', car: listing, trade: { ...offer, viewing_time: 'Sat, for $5,000' }, result: 'only_a_time' },
    { name: 'cash both ways', car: listing, trade: { ...offer, cash_from_seller: 100 }, result: 'needs_details' },
    { name: "more cash than the car's price (overpayment pattern)", car: listing, trade: { ...offer, cash_from_buyer: 12_000 }, result: 'scam_pattern' },
    { name: 'asking the seller to add the whole price or more', car: listing, trade: { ...offer, cash_from_buyer: 0, cash_from_seller: 10_000 }, result: 'not_worth_sending' },
  ])('stops $name in code', ({ car, trade, result }) => {
    expect(checkTrade(car, trade)).toMatchObject({ result });
  });
});
