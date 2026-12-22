import { describe, expect, it } from 'vitest';

import { type TelegramLink } from '@/features/telegram/types/telegram';

import { remainingLinkTtl } from './remaining-link-ttl';

const link = (createdAt: number): TelegramLink => ({ purpose: 'buyer-phone', status: 'pending', createdAt });

describe('remainingLinkTtl', () => {
  it.each([
    { elapsedMs: 0, expected: 600 },
    { elapsedMs: 59_900, expected: 541 },
    { elapsedMs: 600_000, expected: 1 },
    { elapsedMs: 9_999_999, expected: 1 },
  ])('after $elapsedMs ms → $expected s', ({ elapsedMs, expected }) => {
    expect(remainingLinkTtl(link(1_000_000), 1_000_000 + elapsedMs)).toBe(expected);
  });
});
