import { describe, expect, it } from 'vitest';

import { toGeorgianMobile } from './georgian-mobile';

describe('toGeorgianMobile', () => {
  it.each(['555123456', '555 12 34 56', '555-123-456', '+995 555 123 456', '995555123456', '(555) 123 456'])('reads %s', (input) => {
    expect(toGeorgianMobile(input)).toBe('+995555123456');
  });

  it.each(['', '322123456', '55512345', '5551234567', '+44 7911 123456', '995322123456', '555abc456', '+995555123456789'])('refuses %s', (input) => {
    expect(toGeorgianMobile(input)).toBeNull();
  });
});
