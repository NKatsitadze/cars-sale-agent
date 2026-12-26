import { describe, expect, it } from 'vitest';

import { checkCurrency } from './check-currency';

describe('checkCurrency', () => {
  it("accepts the listing's currency, or a number with no currency", () => {
    expect(checkCurrency('GEL', 'GEL')).toBeNull();
    expect(checkCurrency('not-said', 'USD')).toBeNull();
  });

  it.each([['GEL', 'USD'], ['USD', 'GEL'], ['other', 'EUR']] as const)('refuses %s for a car in %s', (said, currency) => {
    expect(checkCurrency(said, currency)).toMatchObject({ result: 'wrong_currency', next: expect.stringContaining(`in ${currency}`) });
  });
});
