import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { requestVerification: vi.fn() } }));
vi.mock('@/features/chat/service/review-trade.service', () => ({ reviewTradeService: vi.fn() }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { findById: vi.fn() } }));
vi.mock('@/features/deals/service/send-deal.service', () => ({ sendDealService: vi.fn() }));
vi.mock('@/features/negotiation/repository/negotiation', () => ({ negotiationRepository: { findOrStart: vi.fn(), countRefusedTrade: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { find: vi.fn(async () => ({ floorPrice: 9_000 })) } }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { reviewTradeService } from '@/features/chat/service/review-trade.service';
import { type StoredConversation } from '@/features/chat/types/chat';
import { type SubmitTradeInputType } from '@/features/chat/validations/agent-tools';
import { sendDealService } from '@/features/deals/service/send-deal.service';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type ListingFloorDocument, type StoredListing } from '@/features/listings/types/listing';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';

import { submitTradeService } from './submit-trade.service';

const listing = { _id: new ObjectId(), askingPrice: 10_000, currency: 'USD', trades: { allowed: true, rules: '' } } as StoredListing;
const buyer = { name: 'Levan', phone: '+995555000000', telegramUserId: 1, telegramChatId: 2, verifiedAt: new Date() };
const conversation = { _id: new ObjectId(), buyer, messages: [] as StoredConversation['messages'] } as StoredConversation;
const input: SubmitTradeInputType = {
  item: 'Honda Fit 2012, 150,000 km, good condition', item_value: 7_500, cash_from_buyer: 2_000, cash_from_seller: 0, currency: 'USD',
  viewing_time: 'Saturday 11:00',
};
const negotiation = { _id: new ObjectId(), dealId: null } as StoredNegotiation;
const submit = (chat = conversation, car = listing, changes: Partial<SubmitTradeInputType> = {}) =>
  submitTradeService({ listing: car, conversation: chat, input: { ...input, ...changes } });

describe('submitTradeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue(negotiation);
    vi.mocked(reviewTradeService).mockResolvedValue({ data: { verdict: 'forward', reason: 'A car of real value.' }, status: 200 });
    vi.mocked(sendDealService).mockResolvedValue({ data: { result: 'sent' }, status: 200 });
  });

  it('sends a sensible trade to the seller as a trade deal', async () => {
    expect((await submit()).data).toMatchObject({ result: 'sent' });
    expect(sendDealService).toHaveBeenCalledWith({
      listing, conversation, kind: 'trade', price: 2_000, viewingTime: 'Saturday 11:00',
      trade: { item: input.item, itemValue: 7_500, cashFromBuyer: 2_000, cashFromSeller: 0 },
    });
  });

  it.each(['absurd', 'scam'] as const)('never sends a trade the check calls %s', async (verdict) => {
    vi.mocked(reviewTradeService).mockResolvedValue({ data: { verdict, reason: 'x' }, status: 200 });

    expect((await submit()).data).toMatchObject({ result: verdict === 'scam' ? 'scam_pattern' : 'not_worth_sending' });
    expect(sendDealService).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'an old bicycle plus some cash', changes: { item: 'An old mountain bicycle', item_value: 100, cash_from_buyer: 5_000 } },
    { name: 'one below the minimum', changes: { item_value: 6_999 } },
    { name: 'a car whose cash back takes it below', changes: { item_value: 9_500, cash_from_buyer: 0, cash_from_seller: 501 } },
  ])("refuses a trade that doesn't reach the minimum ($name), without saying so or asking the model", async ({ changes }) => {
    const { data } = await submit(conversation, listing, changes);

    expect(data).toMatchObject({ result: 'not_worth_sending' });
    expect(JSON.stringify(data)).not.toMatch(/9,000|9000|minimum|low|enough/i);
    expect(negotiationRepository.countRefusedTrade).toHaveBeenCalledWith(negotiation._id);
    expect(reviewTradeService).not.toHaveBeenCalled();
    expect(sendDealService).not.toHaveBeenCalled();
  });

  it('gives a trade below the minimum the same answer as an unsuitable one, so it says nothing about the minimum', async () => {
    const low = await submit(conversation, listing, { item_value: 100 });
    vi.mocked(reviewTradeService).mockResolvedValue({ data: { verdict: 'absurd', reason: 'x' }, status: 200 });

    expect(low).toEqual(await submit());
  });

  it('sends a trade that reaches the minimum exactly', async () => {
    expect((await submit(conversation, listing, { item_value: 7_000 })).data).toMatchObject({ result: 'sent' });
  });

  it("checks an earlier buyer's trade against the price and minimum they started with", async () => {
    const terms = [
      { id: 'original', askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' as const },
      { id: 't1', askingPrice: 12_000, floorPrice: 11_500, currency: 'USD' as const },
    ];
    const raised = { ...listing, askingPrice: 12_000, termsId: 't1' };
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ terms } as ListingFloorDocument);

    expect((await submit(conversation, raised)).data).toMatchObject({ result: 'sent' });
    expect(vi.mocked(reviewTradeService).mock.lastCall?.[0]).toMatchObject({ askingPrice: 10_000 });

    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue({ ...negotiation, termsId: 't1' });
    expect((await submit(conversation, raised)).data).toMatchObject({ result: 'not_worth_sending' });
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ floorPrice: 9_000 } as ListingFloorDocument);
  });

  it('takes no more trades from a buyer after three refused ones', async () => {
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue({ ...negotiation, refusedTrades: 3 });

    expect((await submit()).data).toMatchObject({ result: 'no_more_trades' });
    expect(sendDealService).not.toHaveBeenCalled();
  });

  it('sends cash dressed up as a trade back to the price check', async () => {
    vi.mocked(reviewTradeService).mockResolvedValue({ data: { verdict: 'cash', reason: 'Money, not an item.' }, status: 200 });

    expect((await submit()).data).toMatchObject({ result: 'cash_offer', next: expect.stringContaining('make_offer') });
    expect(sendDealService).not.toHaveBeenCalled();
  });

  it("refuses amounts in another currency, from the model or in the buyer's words", async () => {
    const inLari = { ...conversation, messages: [{ role: 'user' as const, content: 'My Honda plus 2000 lari' }] };

    expect((await submit(conversation, listing, { currency: 'GEL' })).data).toMatchObject({ result: 'wrong_currency' });
    expect((await submit(inLari)).data).toMatchObject({ result: 'wrong_currency' });
    expect(reviewTradeService).not.toHaveBeenCalled();
    expect(negotiationRepository.countRefusedTrade).not.toHaveBeenCalled();
  });

  it('stops on the code rules without asking the model', async () => {
    expect((await submit(conversation, { ...listing, trades: { allowed: false, rules: '' } })).data).toMatchObject({ result: 'trades_not_accepted' });
    expect(reviewTradeService).not.toHaveBeenCalled();
  });

  it('needs a verified buyer, and one deal per buyer and car', async () => {
    expect((await submit({ ...conversation, buyer: null })).data).toMatchObject({ result: 'needs_verification' });
    expect(conversationRepository.requestVerification).toHaveBeenCalledWith(conversation._id);
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue({ ...negotiation, dealId: new ObjectId() });
    expect((await submit()).data).toMatchObject({ result: 'deal_sent' });
    expect(reviewTradeService).not.toHaveBeenCalled();
  });
});
