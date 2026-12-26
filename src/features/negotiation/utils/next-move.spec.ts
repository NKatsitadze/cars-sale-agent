import { describe, expect, it } from 'vitest';

import { type NegotiationLimits, type NegotiationState } from '@/features/negotiation/types/negotiation';

import { nextMove } from './next-move';
import { startNegotiation } from './start-negotiation';

const LIMITS: NegotiationLimits = { askingPrice: 10_000, floorPrice: 9_000, style: 'normal' };
const START = startNegotiation(10_000);

function play(offers: number[], limits: NegotiationLimits = LIMITS) {
  let state: NegotiationState = startNegotiation(limits.askingPrice);
  return offers.map((offer) => {
    const move = nextMove(limits, state, offer);
    state = move.state;
    return move;
  });
}

const steps = (offers: number[], limits?: NegotiationLimits) => play(offers, limits).map((m) => [m.action, m.price]);

describe('nextMove: a lowballer never moves the price', () => {
  it('holds the asking price, then passes an acceptable last offer to the seller', () => {
    expect(steps([8_000, 8_500, 9_000])).toEqual([
      ['hold', 10_000],
      ['hold', 10_000],
      ['forward', 9_000],
    ]);
  });

  it('gives best and final at the asking price when the last offer is below the minimum', () => {
    expect(steps([5_000, 8_000, 8_500])).toEqual([
      ['hold', 10_000],
      ['hold', 10_000],
      ['final', 10_000],
    ]);
  });

  it('after best and final: forwards an acceptable offer, ends a low one, accepts the final price', () => {
    expect(steps([8_000, 8_200, 8_500, 9_000]).at(-1)).toEqual(['forward', 9_000]);
    expect(steps([8_000, 8_200, 8_500, 8_800]).at(-1)).toEqual(['end', 10_000]);
    expect(steps([8_000, 8_200, 8_500, 10_000]).at(-1)).toEqual(['accept', 10_000]);
  });
});

describe('nextMove: naming no more than before', () => {
  it('uses up no offer, so a later fair offer still reaches the seller', () => {
    expect(steps([7_000, 7_000, 7_500, 7_500, 8_000, 8_000, 7_000, 9_000])).toEqual([
      ['hold', 10_000],
      ['hold', 10_000],
      ['hold', 10_000],
      ['hold', 10_000],
      ['final', 10_000],
      ['final', 10_000],
      ['final', 10_000],
      ['forward', 9_000],
    ]);
  });

  it.each([
    { name: 'acceptable: it goes to the seller', offers: [9_300, 9_300, 9_300], last: ['forward', 9_300] },
    { name: "acceptable and lowered: at the buyer's latest amount", offers: [9_300, 9_200, 9_100], last: ['forward', 9_100] },
    { name: 'too low: one last offer is heard', offers: [7_000, 7_000, 6_500], last: ['final', 10_000] },
  ])('three times in a row is the buyer\'s last word ($name)', ({ offers, last }) => {
    expect(steps(offers).at(-1)).toEqual(last);
  });

  it('gives the same answer above and below the minimum until the last word', () => {
    const actions = (offer: number) => play([offer, offer], { ...LIMITS, style: 'firm' }).map((move) => [move.action, move.price]);
    expect(actions(9_100)).toEqual(actions(8_900));
  });

  it('starts counting again after a higher offer, also on a record saved before repeats were counted', () => {
    expect(play([7_000, 7_000, 7_500]).at(-1)?.state.repeats).toBeUndefined();
    const older: NegotiationState = { currentPrice: 10_000, lastBuyerOffer: 8_000, offersMade: 2, status: 'open' };
    expect(nextMove(LIMITS, older, 8_000)).toMatchObject({ action: 'hold', state: { offersMade: 2, repeats: 1 } });
  });
});

describe('nextMove: a serious buyer', () => {
  it('earns one fixed step per raised offer and gets a deal at the agent price', () => {
    expect(steps([9_300, 9_500, 9_600])).toEqual([
      ['counter', 9_800],
      ['counter', 9_600],
      ['accept', 9_600],
    ]);
  });

  it('earns nothing for repeating an offer, and a step for the next higher one', () => {
    expect(steps([9_300, 9_300, 9_400])).toEqual([
      ['counter', 9_800],
      ['hold', 9_800],
      ['counter', 9_600],
    ]);
  });

  it.each([
    { style: 'firm', offers: [9_300, 9_600], expected: [['hold', 10_000], ['counter', 9_900]] },
    { style: 'eager', offers: [8_600], expected: [['counter', 9_700]] },
  ] as const)('a $style seller', ({ style, offers, expected }) => {
    expect(steps([...offers], { ...LIMITS, style, floorPrice: 8_000 })).toEqual(expected);
  });

  it('accepts the buyer offer when one more step would pass it', () => {
    expect(steps([9_850])).toEqual([['accept', 9_850]]);
  });

  it('never steps below the floor', () => {
    expect(steps([9_000, 9_100], { ...LIMITS, floorPrice: 9_700 })).toEqual([
      ['counter', 9_800],
      ['counter', 9_700],
    ]);
  });
});

describe('nextMove: single offers', () => {
  it.each([
    { offer: 12_500, action: 'suspicious', price: 10_000, status: 'ended' },
    { offer: 10_500, action: 'accept', price: 10_000, status: 'accepted' },
    { offer: 9_900, action: 'accept', price: 9_900, status: 'accepted' },
    { offer: 3_000, action: 'hold', price: 10_000, status: 'open' },
  ])('offer $offer → $action at $price', ({ offer, action, price, status }) => {
    expect(nextMove(LIMITS, START, offer)).toMatchObject({ action, price, state: { status, offersMade: 1 } });
  });

  it('rounds steps to sizes that fit the price', () => {
    expect(nextMove({ askingPrice: 4_990, floorPrice: 4_000, style: 'normal' }, startNegotiation(4_990), 4_600).price).toBe(4_890);
    expect(nextMove({ askingPrice: 950, floorPrice: 700, style: 'normal' }, startNegotiation(950), 900).price).toBe(931);
  });

  it.each(['accepted', 'forwarded', 'ended'] as const)('keeps a %s negotiation closed', (status) => {
    const state = { ...START, status };
    expect(nextMove(LIMITS, state, 9_999).state).toBe(state);
  });
});

describe('nextMove: invalid input', () => {
  it.each([0, -5, Number.NaN, Number.POSITIVE_INFINITY])('rejects the offer %s', (offer) => {
    expect(() => nextMove(LIMITS, START, offer)).toThrow(RangeError);
  });

  it.each([
    { askingPrice: 10_000, floorPrice: 11_000 },
    { askingPrice: 10_000, floorPrice: 0 },
    { askingPrice: Number.NaN, floorPrice: 9_000 },
  ])('rejects limits $askingPrice / $floorPrice', (limits) => {
    expect(() => nextMove({ ...limits, style: 'normal' }, START, 9_000)).toThrow(RangeError);
  });
});
