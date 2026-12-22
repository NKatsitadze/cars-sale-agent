import { describe, expect, it } from 'vitest';

import { normalizePhone } from './normalize-phone';

describe('normalizePhone', () => {
  it.each([
    ['995555123456', '+995555123456'],
    ['+995 555 12 34 56', '+995555123456'],
    ['+1 (415) 555-0100', '+14155550100'],
  ])('%j → %j', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });
});
