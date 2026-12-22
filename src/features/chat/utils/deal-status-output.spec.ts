import { describe, expect, it } from 'vitest';

import { dealStatusOutput } from './deal-status-output';

describe('dealStatusOutput', () => {
  it('names the status and tells the agent what it means', () => {
    expect(dealStatusOutput('in-progress')).toEqual({ result: 'deal_in_progress', next: "The seller has this buyer's deal and will call them." });
    expect(dealStatusOutput('fell-through').result).toBe('deal_fell_through');
    expect(dealStatusOutput('declined').next).toContain('negotiation is closed');
  });
});
