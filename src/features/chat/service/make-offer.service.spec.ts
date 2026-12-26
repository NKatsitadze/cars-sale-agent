import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { requestVerification: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { find: vi.fn() } }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { findById: vi.fn(async () => ({ status: 'in-progress' })) } }));
vi.mock('@/features/negotiation/repository/negotiation', () => ({ negotiationRepository: { findOrStart: vi.fn(), save: vi.fn(async () => true) } }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type StoredConversation } from '@/features/chat/types/chat';
import { type MakeOfferInputType } from '@/features/chat/validations/agent-tools';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type ListingFloorDocument, type StoredListing } from '@/features/listings/types/listing';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';
import { startNegotiation } from '@/features/negotiation/utils/start-negotiation';

import { makeOfferService } from './make-offer.service';

const listing = { _id: new ObjectId(), askingPrice: 10_000, currency: 'USD', style: 'normal', dealType: 'inspection' } as StoredListing;
const buyer = { name: 'Levan', phone: '+995555000000', telegramUserId: 1, telegramChatId: 2, verifiedAt: new Date() };
const verified = { _id: new ObjectId(), buyer, messages: [] as StoredConversation['messages'] } as StoredConversation;
const negotiation = (extra: Partial<StoredNegotiation> = {}) =>
  ({ _id: new ObjectId(), state: startNegotiation(10_000), outcome: null, dealId: null, ...extra }) as StoredNegotiation;
const offer = (amount: number, conversation = verified, car = listing, currency: MakeOfferInputType['currency'] = 'not-said') =>
  makeOfferService({ listing: car, conversation, input: { amount, currency } });

describe('makeOfferService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ floorPrice: 9_000 } as ListingFloorDocument);
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue(negotiation());
  });

  it('asks an unverified buyer to verify first, and counts nothing', async () => {
    const { data } = await offer(9_000, { ...verified, buyer: null });

    expect(data).toMatchObject({ result: 'needs_verification', next: expect.stringContaining("say only that you'll check the offer") });
    expect(conversationRepository.requestVerification).toHaveBeenCalledWith(verified._id);
    expect(negotiationRepository.findOrStart).not.toHaveBeenCalled();
  });

  it("runs the offer through the engine on the buyer's own negotiation and saves the new state", async () => {
    const { data, status } = await offer(8_000);

    expect(status).toBe(200);
    expect(data).toMatchObject({ result: 'price_holds', price: '10,000 USD', offers_left: 3 });
    expect(negotiationRepository.findOrStart).toHaveBeenCalledWith(listing, buyer.phone);
    expect(vi.mocked(negotiationRepository.save).mock.lastCall?.slice(1)).toEqual([
      { currentPrice: 10_000, lastBuyerOffer: 8_000, offersMade: 1, status: 'open' }, null,
    ]);
  });

  it('records an agreed price as a deal, and as an offer on an offers-only car', async () => {
    await offer(10_000);
    expect(vi.mocked(negotiationRepository.save).mock.lastCall?.[2]).toEqual({ kind: 'deal', price: 10_000 });

    await offer(10_000, verified, { ...listing, dealType: 'offers-only' });
    expect(vi.mocked(negotiationRepository.save).mock.lastCall?.[2]).toEqual({ kind: 'offer', price: 10_000 });
  });

  it("records a passed-on last offer at the buyer's own amount", async () => {
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue(
      negotiation({ state: { currentPrice: 10_000, lastBuyerOffer: 8_500, offersMade: 2, status: 'open' } }),
    );

    const { data } = await offer(9_100);

    expect(data).toMatchObject({ result: 'offer_to_pass_on', price: '9,100 USD' });
    expect(vi.mocked(negotiationRepository.save).mock.lastCall?.[2]).toEqual({ kind: 'offer', price: 9_100 });
  });

  it('does not reopen a settled negotiation or one whose deal was sent', async () => {
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValueOnce(negotiation({ outcome: { kind: 'deal', price: 9_800 } }));
    expect((await offer(5_000)).data).toMatchObject({ result: 'agreed', price: '9,800 USD' });

    vi.mocked(negotiationRepository.findOrStart).mockResolvedValueOnce(negotiation({ outcome: { kind: 'offer', price: 9_000 } }));
    expect((await offer(8_500)).data).toMatchObject({ result: 'offer_to_pass_on', next: expect.stringContaining("The buyer's own offer of 9,000 USD") });

    vi.mocked(negotiationRepository.findOrStart).mockResolvedValueOnce(negotiation({ dealId: new ObjectId() }));
    expect((await offer(5_000)).data).toMatchObject({ result: 'deal_in_progress' });

    expect(negotiationRepository.save).not.toHaveBeenCalled();
  });

  it.each(['GEL', 'EUR', 'other'] as const)('never counts an offer named in another currency (%s), even an unverified one', async (currency) => {
    for (const chat of [verified, { ...verified, buyer: null }]) {
      expect((await offer(9_500, chat, listing, currency)).data).toMatchObject({ result: 'wrong_currency', next: expect.stringContaining('USD') });
    }
    expect(negotiationRepository.findOrStart).not.toHaveBeenCalled();
    expect(conversationRepository.requestVerification).not.toHaveBeenCalled();
  });

  it("refuses lari in the buyer's words even when the model leaves the currency out", async () => {
    expect((await offer(9_500, { ...verified, messages: [{ role: 'user', content: 'I pay 9500 lari' }] })).data).toMatchObject({ result: 'wrong_currency' });
    expect(negotiationRepository.findOrStart).not.toHaveBeenCalled();
  });

  it("counts an offer in the listing's own currency", async () => {
    expect((await offer(10_000, verified, listing, 'USD')).data).toMatchObject({ result: 'agreed' });
  });

  it('asks to try again when another device changed the negotiation in between', async () => {
    vi.mocked(negotiationRepository.save).mockResolvedValueOnce(false);

    expect((await offer(10_000)).data).toMatchObject({ result: 'try_again' });
  });

  it('keeps the old price and minimum for a buyer who started before the seller raised them', async () => {
    const raised = { ...listing, askingPrice: 11_000, termsId: 't1' };
    const terms = [
      { id: 'original', askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' as const },
      { id: 't1', askingPrice: 11_000, floorPrice: 10_500, currency: 'USD' as const },
    ];
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ terms } as ListingFloorDocument);

    expect((await offer(10_000, verified, raised)).data).toMatchObject({ result: 'agreed', price: '10,000 USD' });

    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue(negotiation({ termsId: 't1', state: startNegotiation(11_000) }));
    expect((await offer(10_000, verified, raised)).data).toMatchObject({ result: 'counter', price: '10,800 USD' });
  });

  it('turns an agreed price into an offer once the seller only collects offers', async () => {
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue(negotiation({ outcome: { kind: 'deal', price: 9_800 } }));

    expect((await offer(9_800, verified, { ...listing, dealType: 'offers-only' })).data).toMatchObject({ result: 'offer_to_pass_on', price: '9,800 USD' });
  });

  it('counts nothing while the currency is changing under the chat', async () => {
    const terms = [{ id: 'original', askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' as const }, { id: 't1', askingPrice: 27_000, floorPrice: 25_000, currency: 'GEL' as const }];
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ terms } as ListingFloorDocument);

    expect((await offer(9_500, verified, { ...listing, askingPrice: 27_000, currency: 'GEL', termsId: 't1' })).data).toMatchObject({ result: 'try_again' });
    expect(negotiationRepository.save).not.toHaveBeenCalled();
  });

  it('never puts the floor in what the agent reads', async () => {
    const outputs = await Promise.all([5_000, 8_999, 9_000, 9_400].map((amount) => offer(amount)));

    expect(JSON.stringify(outputs)).not.toMatch(/9,000|9000/);
  });

  it('fails loudly if a car somehow has no floor', async () => {
    vi.mocked(listingFloorRepository.find).mockResolvedValue(null);

    await expect(offer(9_000)).rejects.toThrow('has no floor');
  });
});
