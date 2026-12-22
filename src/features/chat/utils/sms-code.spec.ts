import { describe, expect, it } from 'vitest';

import { createSmsCode, hashSmsCode, matchesSmsCode } from './sms-code';

const SECRET = 's'.repeat(32);
const PHONE = '+995555123456';

describe('SMS codes', () => {
  it('are 6 digits', () => {
    for (let index = 0; index < 50; index += 1) expect(createSmsCode()).toMatch(/^\d{6}$/);
  });

  it('match only the same code for the same phone', () => {
    const hash = hashSmsCode(SECRET, PHONE, '012345');

    expect(hash).not.toContain('012345');
    expect(matchesSmsCode(SECRET, PHONE, '012345', hash)).toBe(true);
    expect(matchesSmsCode(SECRET, PHONE, '012346', hash)).toBe(false);
    expect(matchesSmsCode(SECRET, '+995555000000', '012345', hash)).toBe(false);
    expect(matchesSmsCode('t'.repeat(32), PHONE, '012345', hash)).toBe(false);
  });
});
