import { describe, expect, it } from 'vitest';

import { FIRM_AFTER_REPEATS, MAX_BUYER_OFFERS, SERIOUS_SHARE } from '@/features/negotiation/constants/negotiation';
import {
  type NegotiationLimits,
  type NegotiationMove,
  type NegotiationState,
  type NegotiationStyle,
} from '@/features/negotiation/types/negotiation';

import { nextMove } from './next-move';
import { startNegotiation } from './start-negotiation';

const RUNS = 5_000;
const STYLES: NegotiationStyle[] = ['firm', 'normal', 'eager'];

/** Seeded generator (mulberry32), so a failure can be reproduced from its run number. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

type Scenario = { limits: NegotiationLimits; offers: number[] };

function scenario(run: number): Scenario {
  const next = random(run);
  const askingPrice = Math.round(300 + next() * 60_000);
  const floorPrice = Math.max(1, Math.round(askingPrice * (0.55 + next() * 0.45)));
  const style = STYLES[Math.floor(next() * STYLES.length)] ?? 'normal';
  const offers = Array.from({ length: 1 + Math.floor(next() * 7) }, () => Math.max(1, Math.round(askingPrice * (0.3 + next() * 1.1))));
  return { limits: { askingPrice, floorPrice, style }, offers };
}

function playOut({ limits, offers }: Scenario): { moves: NegotiationMove[]; states: NegotiationState[] } {
  const states = [startNegotiation(limits.askingPrice)];
  const moves = offers.map((offer, i) => {
    const move = nextMove(limits, states[i] ?? startNegotiation(limits.askingPrice), offer);
    states.push(move.state);
    return move;
  });
  return { moves, states };
}

const SCENARIOS = Array.from({ length: RUNS }, (_, run) => ({ run, ...scenario(run) }));

describe(`nextMove properties over ${RUNS} random negotiations`, () => {
  it('never shows or agrees a price below the floor or above the asking price', () => {
    for (const s of SCENARIOS) {
      for (const move of playOut(s).moves) {
        expect(move.price, `run ${s.run}`).toBeGreaterThanOrEqual(s.limits.floorPrice);
        expect(move.price, `run ${s.run}`).toBeLessThanOrEqual(s.limits.askingPrice);
      }
    }
  });

  it('never raises its price, and only lowers it after a serious offer that moved up', () => {
    for (const s of SCENARIOS) {
      const { moves, states } = playOut(s);
      moves.forEach((move, i) => {
        const before = states[i];
        const offer = s.offers[i] ?? 0;
        if (!before || move.action === 'accept') return;
        expect(move.state.currentPrice, `run ${s.run}`).toBeLessThanOrEqual(before.currentPrice);
        if (move.state.currentPrice < before.currentPrice) {
          expect(offer > (before.lastBuyerOffer ?? 0), `run ${s.run}`).toBe(true);
          expect(offer, `run ${s.run}`).toBeGreaterThanOrEqual(s.limits.askingPrice * SERIOUS_SHARE[s.limits.style]);
        }
      });
    }
  });

  it('passes an offer to the seller only when it is acceptable and the buyer is out of offers or firm', () => {
    for (const s of SCENARIOS) {
      const { moves } = playOut(s);
      moves.forEach((move, i) => {
        if (move.action !== 'forward' || moves[i - 1]?.action === 'forward') return;
        expect(move.price, `run ${s.run}`).toBe(s.offers[i]);
        expect(move.price, `run ${s.run}`).toBeGreaterThanOrEqual(s.limits.floorPrice);
        const { offersMade, repeats = 0 } = move.state;
        expect(offersMade >= MAX_BUYER_OFFERS || repeats >= FIRM_AFTER_REPEATS, `run ${s.run}`).toBe(true);
      });
    }
  });

  it('accepts only offers at or above the floor, and never above the offer', () => {
    for (const s of SCENARIOS) {
      const { moves } = playOut(s);
      moves.forEach((move, i) => {
        if (move.action !== 'accept' || moves[i - 1]?.action === 'accept') return;
        expect(s.offers[i] ?? 0, `run ${s.run}`).toBeGreaterThanOrEqual(s.limits.floorPrice);
        expect(move.price, `run ${s.run}`).toBeLessThanOrEqual(s.offers[i] ?? 0);
      });
    }
  });

  it('never uses up an offer, moves the price or ends the talk when the buyer names no more than before', () => {
    let repeats = 0;
    for (const s of SCENARIOS) {
      const { moves, states } = playOut(s);
      moves.forEach((move, i) => {
        const before = states[i];
        if (!before || !['open', 'final'].includes(before.status) || (s.offers[i] ?? 0) > (before.lastBuyerOffer ?? 0)) return;
        if (move.action === 'accept') return;
        repeats += 1;
        expect(['hold', 'final', 'forward'], `run ${s.run}`).toContain(move.action);
        expect(move.state, `run ${s.run}`).toMatchObject({ offersMade: before.offersMade, currentPrice: before.currentPrice });
      });
    }
    expect(repeats).toBeGreaterThan(1_000);
  });

  it(`stops negotiating after ${MAX_BUYER_OFFERS} offers`, () => {
    for (const s of SCENARIOS) {
      playOut(s).states.forEach((state) => {
        if (state.offersMade >= MAX_BUYER_OFFERS) expect(state.status, `run ${s.run}`).not.toBe('open');
      });
    }
  });

  it('gives the same moves every time for the same offers', () => {
    for (const s of SCENARIOS.slice(0, 500)) {
      expect(playOut(s).moves, `run ${s.run}`).toEqual(playOut(s).moves);
    }
  });
});
