import { describe, expect, it } from 'vitest';

import { buyerLink } from './buyer-link';

describe('buyerLink', () => {
  it.each([
    ['https://cars.example.com', 'https://cars.example.com/s/abc23defgh'],
    ['https://cars.example.com/', 'https://cars.example.com/s/abc23defgh'],
    ['http://localhost:3000//', 'http://localhost:3000/s/abc23defgh'],
  ])('%s → %s', (appUrl, expected) => {
    expect(buyerLink(appUrl, 'abc23defgh')).toBe(expected);
  });
});
