import { type MessageParam } from '@anthropic-ai/sdk/resources/messages';
import { describe, expect, it } from 'vitest';

import { VERIFIED_NOTE, VERIFIED_NOTE_CONTEXT } from '@/features/chat/constants/chat';

import { checkCurrency } from './check-currency';

const buyer = (...texts: string[]): MessageParam => ({ role: 'user', content: ['(Message sent on Friday.)', ...texts].map((text) => ({ type: 'text', text })) });
const agent = (content: string): MessageParam => ({ role: 'assistant', content });
const REFUSED = { result: 'wrong_currency', next: expect.stringContaining('only in USD') };

describe('checkCurrency', () => {
  it("accepts the listing's currency, or a number with no currency", () => {
    expect(checkCurrency('GEL', 'GEL', [])).toBeNull();
    expect(checkCurrency('not-said', 'USD', [buyer('I offer 9500')])).toBeNull();
    expect(checkCurrency('USD', 'USD', [buyer('9500 dollars')])).toBeNull();
  });

  it.each([['GEL', 'USD'], ['USD', 'GEL'], ['other', 'EUR']] as const)('refuses %s for a car in %s', (said, currency) => {
    expect(checkCurrency(said, currency, [])).toMatchObject({ result: 'wrong_currency', next: expect.stringContaining(`only in ${currency}`) });
  });

  it.each(['not-said', 'USD'] as const)("refuses lari in the buyer's words even when the model passes on %s", (said) => {
    expect(checkCurrency(said, 'USD', [buyer('I will pay 9500 lari')])).toMatchObject(REFUSED);
  });

  it('still refuses after messages without an amount, like the phone check', () => {
    const messages = [buyer('9500 lari'), agent('Please verify your phone. The price is 10,000 USD.'), buyer(VERIFIED_NOTE, VERIFIED_NOTE_CONTEXT), buyer('Saturday 11:00')];
    expect(checkCurrency('not-said', 'USD', messages)).toMatchObject(REFUSED);
  });

  it("counts the buyer's answer once they give an amount again", () => {
    const asked = [buyer('25,000 lari'), agent('Offers are only in USD. How much is it in USD?')];
    expect(checkCurrency('not-said', 'USD', [...asked, buyer('9200')])).toBeNull();
    expect(checkCurrency('USD', 'USD', [...asked, buyer('25,000 lari is 9,200 dollars')])).toBeNull();
  });
});
