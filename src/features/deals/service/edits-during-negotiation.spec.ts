import { ObjectId } from 'mongodb';
import { describe, expect, it, vi } from 'vitest';

/** An in-memory stand-in for the collections, so the real services run against each other. */
const db = vi.hoisted(() => ({ listing: {} as Record<string, unknown>, floor: {} as Record<string, unknown>, negotiation: null as Record<string, unknown> | null }));

vi.mock('@/features/listings/repository/listing', () => ({
  listingRepository: {
    findById: async () => ({ ...db.listing }), findForSeller: async () => ({ ...db.listing }),
    update: async (_id: unknown, _seller: unknown, revision: number, fields: object) => Boolean(Object.assign(db.listing, fields, { revision: revision + 1 })),
  },
}));
vi.mock('@/features/listings/repository/listing-floor', () => ({
  listingFloorRepository: {
    find: async () => structuredClone(db.floor),
    addTerms: async (_id: unknown, original: object, next: object) => {
      db.floor = { terms: [...((db.floor.terms as object[] | undefined) ?? [original]), next] };
    },
  },
}));
vi.mock('@/features/negotiation/repository/negotiation', async () => {
  const { startNegotiation } = await import('@/features/negotiation/utils/start-negotiation');
  const start = ({ askingPrice, termsId }: { askingPrice: number; termsId?: string | null }) =>
    ({ _id: 'n1', state: startNegotiation(askingPrice), outcome: null, dealId: null, termsId: termsId ?? null });
  return {
    negotiationRepository: {
      find: async () => structuredClone(db.negotiation),
      findOrStart: async (listing: { askingPrice: number }) => structuredClone((db.negotiation ??= start(listing))),
      restart: async (_old: unknown, listing: { askingPrice: number }) => void (db.negotiation = start(listing)),
      save: async (_old: unknown, state: object, outcome: object | null) => Boolean(Object.assign(db.negotiation ?? {}, { state, outcome })),
      close: vi.fn(), claimDeal: async () => true,
    },
  };
});
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { create: async () => 'd1', setSellerMessage: vi.fn() } }));
vi.mock('@/features/auth/repository/user', () => ({ userRepository: { findById: async () => ({ telegramChatId: 1 }) } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { setDealStatus: vi.fn() } }));
vi.mock('@/features/chat/repository/unanswered-question', () => ({ unansweredQuestionRepository: {} }));
vi.mock('@/features/telegram/service/send-deal-message.service', () => ({ sendDealMessageService: vi.fn(async () => ({ data: { messageId: 1 }, status: 200 })) }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));

import { makeOfferService } from '@/features/chat/service/make-offer.service';
import { proposeDealService } from '@/features/chat/service/propose-deal.service';
import { refreshFactsService } from '@/features/chat/service/refresh-facts.service';
import { type StoredConversation } from '@/features/chat/types/chat';
import { updateListingService } from '@/features/listings/service/update-listing.service';
import { type StoredListing } from '@/features/listings/types/listing';
import { type UpdateListingInputType } from '@/features/listings/validations/listing';
import { sendDealMessageService } from '@/features/telegram/service/send-deal-message.service';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';

const RUNS = 3_000;
const id = new ObjectId();
const conversation = { _id: new ObjectId(), factSheet: '', messages: [], buyer: { name: 'B', phone: '+995555000000', telegramChatId: null } } as unknown as StoredConversation;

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

function publish(askingPrice: number, floorPrice: number, style: string) {
  db.listing = {
    _id: id, sellerId: id, status: 'active', askingPrice, currency: 'USD', style, dealType: 'inspection', car: { make: 'A', model: 'B', year: 2015 },
    highlights: [], flaws: [], facts: [], trades: { allowed: false }, viewing: [], confirmedAt: new Date(0), createdAt: new Date(0),
  };
  (db.listing.car as Record<string, unknown>).mileageKm = 1;
  db.floor = { floorPrice };
  db.negotiation = null;
}

describe(`${RUNS} random negotiations with the seller editing the price in between`, () => {
  it("never sends below the buyer's own minimum, never asks more than the public price, and never needs the last check", async () => {
    let sent = 0;
    let kept = 0;
    for (let run = 0; run < RUNS; run += 1) {
      const next = random(run);
      const price = () => 5_000 + Math.round(next() * 10_000);
      const asking = price();
      publish(asking, Math.round(asking * (0.7 + next() * 0.3)), ['firm', 'normal', 'eager'][Math.floor(next() * 3)] ?? 'normal');
      vi.mocked(sendDealMessageService).mockClear();

      for (let turn = 0; turn < 8 && !vi.mocked(sendDealMessageService).mock.calls.length; turn += 1) {
        if (next() < 0.35) {
          const askingPrice = next() < 0.8 ? Math.round(Number(db.listing.askingPrice) * (0.85 + next() * 0.3)) : price();
          const input = {
            facts: [], askingPrice, floorPrice: Math.round(askingPrice * (0.7 + next() * 0.3)), currency: next() < 0.1 ? 'EUR' : 'USD', revision: db.listing.revision ?? 0,
          } as unknown as UpdateListingInputType;
          expect((await updateListingService({ sellerId: id.toString(), listingId: id.toString(), input })).status).toBe(200);
        }
        const listing = { ...db.listing } as unknown as StoredListing;
        await refreshFactsService({ listing, conversation });
        const offered = Math.round(listing.askingPrice * (0.7 + next() * 0.4));
        await makeOfferService({ listing, conversation, input: { amount: offered, currency: 'not-said' } });
        const own = db.negotiation as unknown as { termsId: string | null; state: { currentPrice: number }; outcome: { price: number } | null };
        expect(own.outcome?.price ?? own.state.currentPrice, `run ${run}`).toBeLessThanOrEqual(listing.askingPrice);

        await proposeDealService({ listing, conversation, input: { viewing_time: 'Saturday 11:00' } });
        const message = vi.mocked(sendDealMessageService).mock.lastCall?.[0].deal;
        if (!message) continue;
        const terms = db.floor.terms as Array<{ id: string; floorPrice: number; currency: string }> | undefined;
        const minimum = terms ? terms.find((version) => version.id === (own.termsId ?? 'original')) : { floorPrice: db.floor.floorPrice as number, currency: 'USD' };
        expect(message.price, `run ${run}`).toBeGreaterThanOrEqual(minimum?.floorPrice ?? Infinity);
        expect(message.currency, `run ${run}`).toBe(minimum?.currency);
        sent += 1;
        if (message.earlierTerms) kept += 1;
      }
    }
    expect(sendServerErrorToSentry).not.toHaveBeenCalled();
    expect(sent).toBeGreaterThan(500);
    expect(kept).toBeGreaterThan(50);
  }, 30_000);
});
