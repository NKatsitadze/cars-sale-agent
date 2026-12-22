import { describe, expect, it } from 'vitest';

import { buyerNoticeText } from './buyer-notice-text';

const offer = { kind: 'offer', price: 9_000, currency: 'USD' } as const;

describe('buyerNoticeText', () => {
  it.each([
    { notice: 'in-progress', text: '📞 The seller of the Prius got your offer of 9,000 USD and will call you.' },
    { notice: 'declined', text: 'The seller of the Prius declined your offer of 9,000 USD. Thanks for your interest.' },
    { notice: 'expired', text: "The seller of the Prius didn't answer your offer of 9,000 USD within 48 hours, so it expired." },
    { notice: 'closed', text: 'The Prius is no longer for sale, so your offer of 9,000 USD is closed.' },
  ] as const)('$notice', ({ notice, text }) => {
    expect(buyerNoticeText(notice, offer, 'Prius')).toBe(text);
  });

  it('names agreed deals and trades in their own words', () => {
    expect(buyerNoticeText('declined', { ...offer, kind: 'deal' }, 'Prius')).toContain('declined your deal at 9,000 USD');
    expect(buyerNoticeText('declined', { ...offer, kind: 'trade' }, 'Prius')).toContain('declined your trade offer');
  });

  it('never mentions other buyers', () => {
    for (const notice of ['in-progress', 'declined', 'expired', 'closed'] as const) {
      expect(buyerNoticeText(notice, offer, 'Prius')).not.toMatch(/other|someone|another/i);
    }
  });
});
