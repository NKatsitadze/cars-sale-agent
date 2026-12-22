import { describe, expect, it } from 'vitest';

import { listingButtons } from './listing-buttons';
import { parseListingCallback } from './parse-listing-callback';

const ID = '6b2a0000000000000000b001';

describe('listingButtons', () => {
  it('asks "still for sale?" with three choices, each a callback the parser reads back', () => {
    const markup = listingButtons(ID, 'check-in');
    const row = 'inline_keyboard' in markup ? (markup.inline_keyboard[0] ?? []) : [];

    expect(row.map((button) => button.text)).toEqual(['✅ Still for sale', '⏸ Pause', '🏁 Sold']);
    expect(row.map((button) => parseListingCallback(button.callback_data)?.choice)).toEqual(['keep', 'pause', 'sold']);
  });

  it('offers only Resume for a paused car', () => {
    expect(listingButtons(ID, 'paused')).toEqual({ inline_keyboard: [[{ text: '▶️ Resume', callback_data: `listing:${ID}:resume` }]] });
  });
});
