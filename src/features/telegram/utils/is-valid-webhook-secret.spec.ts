import { describe, expect, it } from 'vitest';

import { isValidWebhookSecret } from './is-valid-webhook-secret';

const SECRET = 'f'.repeat(64);

describe('isValidWebhookSecret', () => {
  it('accepts the configured secret', () => {
    expect(isValidWebhookSecret(SECRET, SECRET)).toBe(true);
  });

  it.each([
    { received: null, expected: SECRET },
    { received: '', expected: SECRET },
    { received: 'e'.repeat(64), expected: SECRET },
    { received: 'f'.repeat(63), expected: SECRET },
    { received: SECRET, expected: undefined },
  ])('rejects $received against $expected', ({ received, expected }) => {
    expect(isValidWebhookSecret(received, expected)).toBe(false);
  });
});
