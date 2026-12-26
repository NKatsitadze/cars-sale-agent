import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { setDealStatus: vi.fn() } }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { create: vi.fn(async () => 'd1'), delete: vi.fn(), setSellerMessage: vi.fn() } }));
vi.mock('@/features/auth/repository/user', () => ({ userRepository: { findById: vi.fn(async () => ({ telegramChatId: 777 })) } }));
vi.mock('@/features/negotiation/repository/negotiation', () => ({
  negotiationRepository: { findOrStart: vi.fn(), claimDeal: vi.fn(async () => true), releaseDeal: vi.fn(), close: vi.fn() },
}));
vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findById: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { find: vi.fn() } }));
vi.mock('@/features/telegram/service/send-deal-message.service', () => ({ sendDealMessageService: vi.fn(async () => ({ data: { messageId: 5 }, status: 200 })) }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));

import { type StoredConversation } from '@/features/chat/types/chat';
import { dealRepository } from '@/features/deals/repository/deal';
import { type SendDealServiceParams, type TradeOffer } from '@/features/deals/types/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type ListingFloorDocument, type StoredListing } from '@/features/listings/types/listing';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';
import { sendDealMessageService } from '@/features/telegram/service/send-deal-message.service';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';

import { sendDealService } from './send-deal.service';

const listing = {
  _id: new ObjectId(), sellerId: new ObjectId(), status: 'active', askingPrice: 10_000, currency: 'USD',
  car: { make: 'Toyota', model: 'Prius', year: 2015 }, flaws: [],
} as unknown as StoredListing;
const conversation = { _id: new ObjectId(), buyer: { name: 'Levan', phone: '+995555000000', telegramChatId: 2 } } as StoredConversation;
const negotiation = { _id: new ObjectId(), dealId: null } as StoredNegotiation;
const trade = (itemValue: number, cashFromBuyer = 0, cashFromSeller = 0): TradeOffer => ({ item: 'Honda Fit 2012', itemValue, cashFromBuyer, cashFromSeller });
const send = (changes: Partial<SendDealServiceParams>) =>
  sendDealService({ listing, conversation, kind: 'offer', price: 9_000, viewingTime: 'Saturday 11:00', trade: null, ...changes });

describe('sendDealService: the last check before the seller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue(negotiation);
    vi.mocked(listingRepository.findById).mockResolvedValue(listing);
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ floorPrice: 9_000 } as ListingFloorDocument);
  });

  it.each([
    { name: 'an offer', changes: { kind: 'offer', price: 8_999 } },
    { name: 'a deal', changes: { kind: 'deal', price: 5_000 } },
    { name: 'a trade', changes: { kind: 'trade', price: 1_000, trade: trade(7_999, 1_000) } },
    { name: 'a trade after the cash back', changes: { kind: 'trade', price: 0, trade: trade(9_500, 0, 501) } },
  ] as const)('stops $name below the minimum whatever came before, closes the negotiation and reports it', async ({ changes }) => {
    expect((await send(changes)).data).toEqual({ result: 'refused' });

    expect(negotiationRepository.close).toHaveBeenCalledWith(negotiation._id);
    expect(dealRepository.create).not.toHaveBeenCalled();
    expect(sendDealMessageService).not.toHaveBeenCalled();
    const [error] = vi.mocked(sendServerErrorToSentry).mock.lastCall ?? [];
    expect(String(error)).toContain('below the minimum');
    expect(String(error).replace(listing._id.toString(), '')).not.toMatch(/\d{3}/);
  });

  it('lets a price at the minimum, and a trade that reaches it, through', async () => {
    expect((await send({ price: 9_000 })).data).toEqual({ result: 'sent' });
    expect((await send({ kind: 'trade', price: 2_000, trade: trade(7_000, 2_000) })).data).toEqual({ result: 'sent' });
  });

  it('judges a buyer by the minimum they started with, and tells the seller so', async () => {
    const terms = [
      { id: 'original', askingPrice: 10_000, floorPrice: 9_000, currency: 'USD' as const },
      { id: 't1', askingPrice: 11_000, floorPrice: 10_500, currency: 'USD' as const },
    ];
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ terms } as ListingFloorDocument);
    vi.mocked(listingRepository.findById).mockResolvedValue({ ...listing, askingPrice: 11_000, termsId: 't1' });

    expect((await send({ price: 9_000 })).data).toEqual({ result: 'sent' });
    expect(vi.mocked(sendDealMessageService).mock.lastCall?.[0].deal).toMatchObject({ askingPrice: 10_000, earlierTerms: true });

    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue({ ...negotiation, termsId: 't1' });
    expect((await send({ price: 10_499 })).data).toEqual({ result: 'refused' });
    expect((await send({ price: 10_500 })).data).toEqual({ result: 'sent' });
    expect(vi.mocked(sendDealMessageService).mock.lastCall?.[0].deal).toMatchObject({ askingPrice: 11_000, earlierTerms: false });
  });

  it.each(['paused', 'sold'] as const)('sends nothing for a car that was %s while the agent was answering', async (status) => {
    vi.mocked(listingRepository.findById).mockResolvedValue({ ...listing, status });

    expect((await send({})).data).toEqual({ result: 'not_for_sale' });
    expect(sendDealMessageService).not.toHaveBeenCalled();
  });

  it('sends nothing for a car that was deleted meanwhile, and refuses to guess a missing minimum', async () => {
    vi.mocked(listingRepository.findById).mockResolvedValueOnce(null);
    expect((await send({})).data).toEqual({ result: 'not_for_sale' });

    vi.mocked(listingFloorRepository.find).mockResolvedValue(null);
    await expect(send({})).rejects.toThrow('has no floor');
    expect(sendDealMessageService).not.toHaveBeenCalled();
  });
});
