import { describe, expect, it } from 'vitest';

import { parseStartToken } from './parse-start-token';

const TOKEN = 'a'.repeat(32);

describe('parseStartToken', () => {
  it.each([
    [`/start ${TOKEN}`, TOKEN],
    [`  /start   ${TOKEN}  `, TOKEN],
    [`/start@ShopAmbassadorBot ${TOKEN}`, TOKEN],
  ])('reads the token from %j', (text, expected) => {
    expect(parseStartToken(text)).toBe(expected);
  });

  it.each(['/start', '/start abc', `/start ${'g'.repeat(32)}`, `/start ${TOKEN} extra`, `hello ${TOKEN}`, `/start ${TOKEN.toUpperCase()}`])(
    'returns null for %j',
    (text) => {
      expect(parseStartToken(text)).toBeNull();
    },
  );
});
