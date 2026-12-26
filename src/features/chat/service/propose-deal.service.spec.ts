import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { requestVerification: vi.fn() } }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { findById: vi.fn() } }));
vi.mock('@/features/deals/service/send-deal.service', () => ({ sendDealService: vi.fn() }));
vi.mock('@/features/negotiation/repository/negotiation', () => ({ negotiationRepository: { find: vi.fn() } }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type StoredConversation } from '@/features/chat/types/chat';
import { dealRepository } from '@/features/deals/repository/deal';
import { sendDealService } from '@/features/deals/service/send-deal.service';
import { type StoredDeal } from '@/features/deals/types/deal';
import { type StoredListing } from '@/features/listings/types/listing';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';

import { proposeDealService } from './propose-deal.service';

const listing = { _id: new ObjectId() } as StoredListing;
const buyer = { name: 'Levan', phone: '+995555000000', telegramUserId: 1, telegramChatId: 2, verifiedAt: new Date() };
const conversation = { _id: new ObjectId(), buyer } as StoredConversation;
const negotiation = { _id: new ObjectId(), outcome: { kind: 'offer', price: 9_100 }, dealId: null } as StoredNegotiation;
const propose = (chat = conversation, viewingTime = 'Saturday 11:00') =>
  proposeDealService({ listing, conversation: chat, input: { viewing_time: viewingTime } });

describe('proposeDealService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(negotiationRepository.find).mockResolvedValue(negotiation);
    vi.mocked(sendDealService).mockResolvedValue({ data: { result: 'sent' }, status: 200 });
  });

  it('sends the outcome the engine stored (kind and price), never a number from the model', async () => {
    expect((await propose()).data).toMatchObject({ result: 'sent' });
    expect(sendDealService).toHaveBeenCalledWith({ listing, conversation, kind: 'offer', price: 9_100, viewingTime: 'Saturday 11:00', trade: null });
  });

  it('tells the agent to ask again later when Telegram failed', async () => {
    vi.mocked(sendDealService).mockResolvedValue({ data: { result: 'not_sent' }, status: 200 });

    expect((await propose()).data).toMatchObject({ result: 'not_sent', next: expect.stringContaining('try again in a few minutes') });
  });

  it.each([
    { result: 'refused', next: 'no deal' },
    { result: 'not_for_sale', next: "isn't taking offers" },
  ] as const)('tells the agent when the last check stopped the deal ($result)', async ({ result, next }) => {
    vi.mocked(sendDealService).mockResolvedValue({ data: { result }, status: 200 });

    expect((await propose()).data).toMatchObject({ result, next: expect.stringContaining(next) });
  });

  it('sends an agreed deal as an offer when the seller switched to "only collect offers"', async () => {
    vi.mocked(negotiationRepository.find).mockResolvedValue({ ...negotiation, outcome: { kind: 'deal', price: 9_800 } });
    const offersOnly = { ...listing, dealType: 'offers-only' } as StoredListing;
    await proposeDealService({ listing: offersOnly, conversation, input: { viewing_time: 'Saturday 11:00' } });

    expect(sendDealService).toHaveBeenCalledWith(expect.objectContaining({ kind: 'offer', price: 9_800 }));
  });

  it('refuses a viewing time that carries an offer', async () => {
    expect((await propose(conversation, 'Saturday 11:00, buyer pays $5,000')).data).toMatchObject({ result: 'only_a_time' });
    expect(sendDealService).not.toHaveBeenCalled();
  });

  it('sends nothing for an unverified buyer or before a price is agreed', async () => {
    expect((await propose({ ...conversation, buyer: null })).data).toMatchObject({ result: 'needs_verification' });
    expect(conversationRepository.requestVerification).toHaveBeenCalledWith(conversation._id);
    vi.mocked(negotiationRepository.find).mockResolvedValue({ ...negotiation, outcome: null });
    expect((await propose()).data).toMatchObject({ result: 'not_agreed' });
    expect(sendDealService).not.toHaveBeenCalled();
  });

  it('reports where an already-sent deal stands instead of sending another', async () => {
    vi.mocked(negotiationRepository.find).mockResolvedValue({ ...negotiation, dealId: new ObjectId() });
    vi.mocked(dealRepository.findById).mockResolvedValue({ status: 'declined' } as StoredDeal);

    expect((await propose()).data).toMatchObject({ result: 'deal_declined' });
    expect(sendDealService).not.toHaveBeenCalled();
  });
});
