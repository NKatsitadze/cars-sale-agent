import { describe, expect, it } from 'vitest';

import { type NegotiationLimits, type NegotiationState } from '@/features/negotiation/types/negotiation';
import { nextMove } from '@/features/negotiation/utils/next-move';
import { startNegotiation } from '@/features/negotiation/utils/start-negotiation';

import { describeMove } from './describe-move';

const LIMITS: NegotiationLimits = { askingPrice: 10_000, floorPrice: 9_000, style: 'normal' };
const TERMS = { askingPrice: 10_000, currency: 'USD', dealType: 'inspection' } as const;

/** Plays offers through the real engine and describes each move as the agent would read it. */
function play(offers: number[], terms: typeof TERMS | { [K in keyof typeof TERMS]: K extends 'dealType' ? 'offers-only' : (typeof TERMS)[K] } = TERMS) {
  let state: NegotiationState = startNegotiation(LIMITS.askingPrice);
  return offers.map((offer) => {
    const move = nextMove(LIMITS, state, offer);
    state = move.state;
    return describeMove(move, terms);
  });
}

describe('describeMove', () => {
  it('holds against a lowball and says how many offers are left', () => {
    expect(play([8_000])[0]).toEqual({
      result: 'price_holds', price: '10,000 USD', offers_left: 3, next: 'The price stays 10,000 USD. Ask what makes the buyer think it is worth less.',
    });
  });

  it('gives one step for a serious raised offer, and agrees when the buyer meets the price', () => {
    const [counter, agreed] = play([9_500, 9_800]);

    expect(counter).toMatchObject({ result: 'counter', price: '9,800 USD', offers_left: 3 });
    expect(agreed).toMatchObject({ result: 'agreed', price: '9,800 USD' });
    expect(agreed?.next).toContain('subject to the viewing');
    expect(agreed?.next).toContain('propose_deal');
  });

  it('never agrees a price on an offers-only car: an accepted offer is passed on', () => {
    const [passedOn] = play([10_000], { ...TERMS, dealType: 'offers-only' });

    expect(passedOn).toMatchObject({ result: 'offer_to_pass_on', price: '10,000 USD' });
    expect(passedOn?.next).toContain("You can't agree a price");
  });

  it('on an offers-only car, a counter is a price to suggest, never one the seller agrees to', () => {
    const [counter] = play([9_500], { ...TERMS, dealType: 'offers-only' });

    expect(counter).toMatchObject({ result: 'counter', price: '9,800 USD' });
    expect(counter?.next).toContain("You can't agree a price");
  });

  it('passes an acceptable last offer on, without agreeing to it', () => {
    const [, , passedOn] = play([8_000, 8_500, 9_000]);

    expect(passedOn).toMatchObject({ result: 'offer_to_pass_on', price: '9,000 USD' });
    expect(passedOn?.next).toContain("Don't say whether a lower offer would work");
  });

  it('after three low offers the price stays, then there is no deal below it', () => {
    const moves = play([8_000, 8_100, 8_200, 8_300]);

    expect(moves[2]).toMatchObject({ result: 'price_stays', price: '10,000 USD' });
    expect(moves[3]).toMatchObject({ result: 'no_deal' });
  });

  it('says a repeated offer used up nothing, and warns before the last one', () => {
    const [, repeat, , warned] = play([8_000, 8_000, 8_100, 8_200]);

    expect(repeat).toMatchObject({ result: 'price_holds', offers_left: 3, next: expect.stringContaining('call make_offer again') });
    expect(warned).toMatchObject({ result: 'price_stays', offers_left: 1, next: expect.stringContaining('one last offer') });
  });

  it('never calls a price best or final, because an acceptable next offer still goes to the seller', () => {
    const moves = play([8_000, 8_100, 8_200, 9_000]);

    expect(moves.map((move) => move.result)).toEqual(['price_holds', 'price_holds', 'price_stays', 'offer_to_pass_on']);
    expect(JSON.stringify(moves)).not.toMatch(/best|final|lowest/i);
  });

  it('treats a far-too-high offer as a scam sign and repeats the asking price', () => {
    expect(play([50_000])[0]).toMatchObject({ result: 'suspicious_offer', price: '10,000 USD' });
  });

  it('never mentions the floor when the buyer probes below it', () => {
    const text = JSON.stringify(play([5_000, 7_000, 8_900, 8_950]));

    expect(text).not.toMatch(/9,000|9000/);
  });
});
