import { describe, expect, it } from 'vitest';

import { formatPrice } from './format-price';

describe('formatPrice', () => {
  it.each([
    [10_000, 'USD', '10,000 USD'],
    [25_500, 'GEL', '25,500 GEL'],
    [999.6, 'EUR', '1,000 EUR'],
    [0, 'USD', '0 USD'],
  ])('%d %s → %s', (amount, currency, expected) => {
    expect(formatPrice(amount, currency)).toBe(expected);
  });
});
