import { describe, expect, it } from 'vitest';

import { DraftRequestTextSchema } from './draft-request';

describe('DraftRequestTextSchema', () => {
  it('keeps text up to 5,000 characters', () => {
    expect(DraftRequestTextSchema.parse('Prius 2015')).toBe('Prius 2015');
    expect(DraftRequestTextSchema.parse('x'.repeat(5_000))).toHaveLength(5_000);
  });

  it.each([['too long', 'x'.repeat(5_001)], ['a file', new File([], 'a')], ['missing', undefined]])('falls back to empty for %s', (_case, value) => {
    expect(DraftRequestTextSchema.parse(value)).toBe('');
  });
});
