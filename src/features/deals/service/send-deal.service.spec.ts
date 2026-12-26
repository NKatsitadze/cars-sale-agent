import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { setDealStatus: vi.fn() } }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { create: vi.fn(), delete: vi.fn(), setSellerMessage: vi.fn() } }));
vi.mock('@/features/auth/repository/user', () => ({ userRepository: { findById: vi.fn() } }));
vi.mock('@/features/negotiation/repository/negotiation', () => ({ negotiationRepository: { findOrStart: vi.fn(), claimDeal: vi.fn(), releaseDeal: vi.fn(), close: vi.fn() } }));
vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findById: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { find: vi.fn() } }));
vi.mock('@/features/telegram/service/send-deal-message.service', () => ({ sendDealMessageService: vi.fn() }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));

import { userRepository } from '@/features/auth/repository/user';
import { type StoredUser } from '@/features/auth/types/user';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { type StoredConversation } from '@/features/chat/types/chat';
import { dealRepository } from '@/features/deals/repository/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { type ListingFloorDocument, type StoredListing } from '@/features/listings/types/listing';
import { type SendDealServiceParams } from '@/features/deals/types/deal';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';
import { sendDealMessageService } from '@/features/telegram/service/send-deal-message.service';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';

import { sendDealService } from './send-deal.service';

const listing = {
  _id: new ObjectId(), sellerId: new ObjectId(), status: 'active', askingPrice: 10_000, currency: 'USD',
  car: { make: 'Toyota', model: 'Prius', year: 2015 }, flaws: [{ description: 'Scratch', location: 'rear bumper' }],
} as StoredListing;
const buyer = { name: 'Levan', phone: '+995555000000', telegramUserId: 1, telegramChatId: 2, verifiedAt: new Date() };
const conversation = { _id: new ObjectId(), buyer } as StoredConversation;
const negotiation = { _id: new ObjectId(), dealId: null } as StoredNegotiation;
const dealId = new ObjectId();
const send = (changes: Partial<SendDealServiceParams> = {}) =>
  sendDealService({ listing, conversation, kind: 'deal', price: 9_800, viewingTime: 'Saturday 11:00', trade: null, ...changes });

describe('sendDealService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue(negotiation);
    vi.mocked(negotiationRepository.claimDeal).mockResolvedValue(true);
    vi.mocked(userRepository.findById).mockResolvedValue({ telegramChatId: 777 } as StoredUser);
    vi.mocked(dealRepository.create).mockResolvedValue(dealId);
    vi.mocked(sendDealMessageService).mockResolvedValue({ data: { messageId: 55 }, status: 200 });
    vi.mocked(listingRepository.findById).mockResolvedValue(listing);
    vi.mocked(listingFloorRepository.find).mockResolvedValue({ floorPrice: 9_000 } as ListingFloorDocument);
  });

  it('records the deal, sends it to the seller with the verified phone, and keeps the message id', async () => {
    expect((await send()).data).toEqual({ result: 'sent' });

    expect(dealRepository.create).toHaveBeenCalledWith(expect.objectContaining({
      kind: 'deal', price: 9_800, viewingTime: 'Saturday 11:00', acceptedFlaws: ['Scratch (rear bumper)'], status: 'sent', trade: null,
      buyer: { name: 'Levan', phone: '+995555000000', telegramChatId: 2 }, sellerMessageId: null,
    }));
    expect(negotiationRepository.claimDeal).toHaveBeenCalledWith(negotiation._id, dealId);
    expect(sendDealMessageService).toHaveBeenCalledWith({
      chatId: 777, deal: expect.objectContaining({ dealId: dealId.toString(), carTitle: 'Toyota Prius 2015', price: 9_800, buyerPhone: '+995555000000' }),
    });
    expect(dealRepository.setSellerMessage).toHaveBeenCalledWith(dealId, 55);
    expect(conversationRepository.setDealStatus).toHaveBeenCalledWith(conversation._id, 'sent');
  });

  it('expires 48 hours after sending', async () => {
    await send();

    const { createdAt, expiresAt } = vi.mocked(dealRepository.create).mock.lastCall?.[0] ?? {};
    expect((expiresAt?.getTime() ?? 0) - (createdAt?.getTime() ?? 0)).toBe(48 * 3_600_000);
  });

  it('sends nothing when this buyer already sent a deal (from any device)', async () => {
    vi.mocked(negotiationRepository.findOrStart).mockResolvedValue({ ...negotiation, dealId: new ObjectId() });

    expect((await send()).data).toEqual({ result: 'already_sent' });
    expect(dealRepository.create).not.toHaveBeenCalled();
  });

  it('sends one deal only when two devices race: the loser removes its record', async () => {
    vi.mocked(negotiationRepository.claimDeal).mockResolvedValue(false);

    expect((await send()).data).toEqual({ result: 'already_sent' });
    expect(dealRepository.delete).toHaveBeenCalledWith(dealId);
    expect(sendDealMessageService).not.toHaveBeenCalled();
  });

  it('undoes the deal when Telegram fails and reports it, so the buyer can try again', async () => {
    const error = new Error('telegram down');
    vi.mocked(sendDealMessageService).mockRejectedValue(error);

    expect((await send()).data).toEqual({ result: 'not_sent' });
    expect(negotiationRepository.releaseDeal).toHaveBeenCalledWith(negotiation._id);
    expect(dealRepository.delete).toHaveBeenCalledWith(dealId);
    expect(sendServerErrorToSentry).toHaveBeenCalledWith(error, { source: 'send-deal' });
    expect(conversationRepository.setDealStatus).not.toHaveBeenCalled();
  });

  it('refuses an unverified buyer (a caller bug)', async () => {
    await expect(sendDealService({ listing, conversation: { ...conversation, buyer: null }, kind: 'deal', price: 1, viewingTime: 'x', trade: null }))
      .rejects.toThrow('verified buyer');
  });
});
