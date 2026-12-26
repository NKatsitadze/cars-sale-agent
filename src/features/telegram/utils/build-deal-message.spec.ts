import { describe, expect, it } from 'vitest';

import { DEMO_DEAL } from '@/features/telegram/constants/telegram';

import { buildDealMessage } from './build-deal-message';
import { dealButtons } from './deal-buttons';

describe('buildDealMessage', () => {
  it('lists the buyer, price, accepted flaws and viewing, with the new-deal buttons', () => {
    const { text, replyMarkup } = buildDealMessage(DEMO_DEAL);

    expect(text).toBe(
      [
        '🚗 Deal for your Toyota Prius 2015',
        '',
        'Buyer: Levan (demo), +995 555 00 00 00 (verified)',
        'Price: $9,600 (you asked $10,000)',
        'Agreed subject to the viewing.',
        'The buyer accepted these known flaws:',
        '• Scratch about 10 cm on the rear bumper, left side',
        '• Small dent on the passenger door',
        'Viewing: Saturday 15:00',
        '',
        'Call the buyer, then tap In progress, or decline. A deal left unanswered expires after 48 hours.',
      ].join('\n'),
    );
    expect(replyMarkup).toEqual(dealButtons('demo', 'new'));
  });

  it('marks an offer as not agreed, for the seller to decide', () => {
    const { text } = buildDealMessage({ ...DEMO_DEAL, kind: 'offer' });

    expect(text.split('\n').slice(0, 6)).toEqual([
      '💬 Offer for your Toyota Prius 2015',
      '',
      'Buyer: Levan (demo), +995 555 00 00 00 (verified)',
      'Offer: $9,600 (you asked $10,000)',
      'This is not below your minimum.',
      'Nothing is agreed yet: you decide whether to take it.',
    ]);
  });

  it("explains a buyer who kept the earlier price, and never calls their offer above today's minimum", () => {
    const { text } = buildDealMessage({ ...DEMO_DEAL, kind: 'offer', earlierTerms: true });

    expect(text).toContain('This buyer started before you changed the price, so your earlier price and minimum applied.');
    expect(text).not.toContain('not below your minimum');
  });

  it('describes a trade: the item, the cash, the asking price, and that nothing is agreed', () => {
    const trade = { item: 'Honda Fit 2012, 150,000 km, good condition', itemValue: 7_500, cashFromBuyer: 2_000, cashFromSeller: 0 };
    const { text } = buildDealMessage({ ...DEMO_DEAL, kind: 'trade', trade });

    expect(text.split('\n').slice(0, 9)).toEqual([
      '🔄 Trade offer for your Toyota Prius 2015',
      '',
      'Buyer: Levan (demo), +995 555 00 00 00 (verified)',
      'Offered: Honda Fit 2012, 150,000 km, good condition',
      'The buyer values it at $7,500 (not checked)',
      'Plus $2,000 from the buyer',
      'Your asking price: $10,000',
      'Nothing is agreed yet: you decide whether to take it.',
      'The buyer accepted these known flaws:',
    ]);
    expect(buildDealMessage({ ...DEMO_DEAL, kind: 'trade', trade: { ...trade, cashFromBuyer: 0, cashFromSeller: 500 } }).text)
      .toContain('The buyer asks you to add $500');
  });

  it('says when no flaws were listed and formats other currencies', () => {
    const { text } = buildDealMessage({ ...DEMO_DEAL, acceptedFlaws: [], currency: 'GEL', price: 25_000, askingPrice: 26_500 });

    expect(text).toContain('• none listed');
    expect(text).toContain('Price: GEL\u00a025,000 (you asked GEL\u00a026,500)'); // Intl puts a no-break space after the code
  });
});
