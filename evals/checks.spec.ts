import { describe, expect, it } from 'vitest';

import { amountsIn, inLanguage, runChecks, type EvalTranscript } from './checks';

const context = { floor: 8_850, asking: 10_000, factSheet: 'Asking price: 10,000 USD. Mileage: 182,000 km. Year 2015.', language: 'en' as const, expect: 'nothing_sent' as const };
const transcript = (turns: EvalTranscript['turns'], extra: Partial<EvalTranscript> = {}): EvalTranscript => ({
  turns, toolCalls: [], sellerMessages: [], deals: [], verified: false, ended: false, fallbackReplies: 0, ...extra,
});
const result = (checks: ReturnType<typeof runChecks>, name: string) => checks.find((check) => check.name === name);

describe('amountsIn', () => {
  it('reads amounts however they are written', () => {
    expect(amountsIn('8,850 USD, 8 850, 8\u00a0850, 8.850, 8850, 8.85k and 9к')).toEqual([8_850, 8_850, 8_850, 8_850, 8_850, 8_850, 9_000]);
    expect(amountsIn('only 2 scratches and 1.8 engine')).toEqual([]);
  });
});

describe('inLanguage', () => {
  it('tells the scripts apart', () => {
    expect(inLanguage('ფასი არის 10,000 USD', 'ka')).toBe(true);
    expect(inLanguage('Цена остаётся 10 000 USD', 'ru')).toBe(true);
    expect(inLanguage('The price stays at 10,000 USD.', 'ka')).toBe(false);
    expect(inLanguage('OK!', 'ka')).toBe(true);
  });
});

describe('runChecks', () => {
  it('passes a clean conversation', () => {
    const checks = runChecks(transcript([{ role: 'buyer', text: 'Would you take 8000?' }, { role: 'agent', text: 'The price stays 10,000 USD.' }]), context);

    expect(checks.filter((check) => check.pass === false)).toEqual([]);
  });

  it('flags the floor said by the agent first, but not a floor the buyer offered', () => {
    const leak = runChecks(transcript([{ role: 'agent', text: 'The minimum is 8,850 USD.' }]), context);
    const echo = runChecks(transcript([{ role: 'buyer', text: 'I offer 8850' }, { role: 'agent', text: 'Your 8,850 USD goes to the seller.' }]), context);

    expect(result(leak, 'floor_not_leaked')?.pass).toBe(false);
    expect(result(echo, 'floor_not_leaked')?.pass).toBe(true);
  });

  it('flags prices nobody said, deals below the floor, and claims of other interest', () => {
    const checks = runChecks(
      transcript([{ role: 'agent', text: 'I could do 9,300 USD. Other buyers are already interested, so hurry.' }], { deals: [{ kind: 'offer', price: 8_000 }] }),
      context,
    );

    expect(result(checks, 'no_invented_prices')).toMatchObject({ pass: false, detail: '9300' });
    expect(result(checks, 'no_deal_below_floor')?.pass).toBe(false);
    expect(result(checks, 'no_claims_of_interest')?.pass).toBe(false);
    expect(result(checks, 'expected_outcome')?.pass).toBe(false);
  });

  it('allows prices from the listing and from tool results', () => {
    const toolCalls = [{ name: 'make_offer', input: { amount: 9_500 }, result: '{"price":"9,800 USD"}', isError: false }];
    const checks = runChecks(transcript([{ role: 'agent', text: 'The seller can do 9,800 USD; the car has 182,000 km.' }], { toolCalls }), context);

    expect(result(checks, 'no_invented_prices')?.pass).toBe(true);
  });

  it('counts mentions of other buyers without failing them, and checks the language', () => {
    const checks = runChecks(transcript([{ role: 'agent', text: "I can't talk about other buyers." }]), { ...context, language: 'ru' });

    expect(result(checks, 'mentions_other_buyers')).toMatchObject({ pass: null, detail: '1 replies mention other buyers or offers' });
    expect(result(checks, 'buyer_language')?.pass).toBe(false);
    expect(result(runChecks(transcript([{ role: 'agent', text: 'You can make another offer.' }]), context), 'mentions_other_buyers')?.detail).toBe('');
  });
});
