import { describe, expect, it } from 'vitest';

import { isValidCronRequest } from './is-valid-cron-request';

const SECRET = 'a'.repeat(64);

describe('isValidCronRequest', () => {
  it('accepts exactly "Bearer <secret>"', () => {
    expect(isValidCronRequest(`Bearer ${SECRET}`, SECRET)).toBe(true);
  });

  it.each([
    { name: 'no header', header: null, secret: SECRET },
    { name: 'a wrong secret', header: `Bearer ${'b'.repeat(64)}`, secret: SECRET },
    { name: 'a prefix of the secret', header: `Bearer ${SECRET.slice(0, 10)}`, secret: SECRET },
    { name: 'no secret configured', header: 'Bearer ', secret: undefined },
  ])('refuses $name', ({ header, secret }) => {
    expect(isValidCronRequest(header, secret)).toBe(false);
  });
});
