import { describe, expect, it } from 'vitest';

import { parseListingCallback } from './parse-listing-callback';

const ID = '6b2a0000000000000000b001';

describe('parseListingCallback', () => {
  it.each(['keep', 'pause', 'sold', 'resume'] as const)('reads %s', (choice) => {
    expect(parseListingCallback(`listing:${ID}:${choice}`)).toEqual({ listingId: ID, choice });
  });

  it.each([undefined, '', `listing:${ID}:delete`, 'listing:abc:keep', `deal:${ID}:keep`, `listing:${ID}:keep:extra`])('rejects %s', (data) => {
    expect(parseListingCallback(data)).toBeNull();
  });
});
