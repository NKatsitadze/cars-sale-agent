import { describe, expect, it } from 'vitest';

import { parseDealCallback } from './parse-deal-callback';

describe('parseDealCallback', () => {
  it.each([
    ['deal:6761f0c2a1b2c3d4e5f60718:decline', { dealId: '6761f0c2a1b2c3d4e5f60718', choice: 'decline' }],
    ['deal:demo:progress', { dealId: 'demo', choice: 'progress' }],
    ['deal:demo:sold', { dealId: 'demo', choice: 'sold' }],
    ['deal:demo:fell-through', { dealId: 'demo', choice: 'fell-through' }],
  ])('reads %j', (data, expected) => {
    expect(parseDealCallback(data)).toEqual(expected);
  });

  it.each([undefined, '', 'deal:demo', 'deal:demo:accept', 'other:demo:sold', `deal:${'x'.repeat(41)}:sold`, 'deal:a b:sold'])(
    'returns null for %j',
    (data) => {
      expect(parseDealCallback(data)).toBeNull();
    },
  );
});
