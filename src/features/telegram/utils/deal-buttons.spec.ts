import { describe, expect, it } from 'vitest';

import { dealButtons } from './deal-buttons';

describe('dealButtons', () => {
  it('offers Decline and In progress on a new deal', () => {
    expect(dealButtons('abc', 'new')).toEqual({
      inline_keyboard: [[
        { text: '❌ Decline', callback_data: 'deal:abc:decline' },
        { text: '📞 In progress', callback_data: 'deal:abc:progress' },
      ]],
    });
  });

  it("offers Sold and Didn't work out once in progress", () => {
    expect(dealButtons('abc', 'in-progress')).toEqual({
      inline_keyboard: [[
        { text: '✅ Sold to this buyer', callback_data: 'deal:abc:sold' },
        { text: "↩️ Didn't work out", callback_data: 'deal:abc:fell-through' },
      ]],
    });
  });

  it('keeps callback data within Telegram\'s 64-byte limit for a Mongo id', () => {
    const longest = dealButtons('6761f0c2a1b2c3d4e5f60718', 'in-progress');
    const sizes = 'inline_keyboard' in longest ? longest.inline_keyboard.flat().map((b) => Buffer.byteLength(b.callback_data)) : [];
    expect(Math.max(...sizes)).toBeLessThanOrEqual(64);
  });
});
