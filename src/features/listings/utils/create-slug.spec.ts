import { describe, expect, it } from 'vitest';

import { createSlug } from './create-slug';

describe('createSlug', () => {
  it('makes 10 characters from an alphabet without look-alikes', () => {
    for (let i = 0; i < 200; i++) expect(createSlug()).toMatch(/^[2-9a-hjkmnp-z]{10}$/);
  });

  it('is different every time', () => {
    expect(new Set(Array.from({ length: 1_000 }, createSlug)).size).toBe(1_000);
  });
});
