import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { requestVerification: vi.fn() } }));
vi.mock('@/features/chat/service/review-trade.service', () => ({ reviewTradeService: vi.fn() }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { findById: vi.fn() } }));
vi.mock('@/features/deals/service/send-deal.service', () => ({ sendDealService: vi.fn() }));
vi.mock('@/features/negotiation/repository/negotiation', () => ({ negotiationRepository: { find: vi.fn() } }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { reviewTradeService } from '@/features/chat/service/review-trade.service';
import { type StoredConversation } from '@/features/chat/types/chat';
import { sendDealService } from '@/features/deals/service/send-deal.service';
import { type StoredListing } from '@/features/listings/types/listing';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { type StoredNegotiation } from '@/features/negotiation/types/negotiation-record';

import { submitTradeService } from './submit-trade.service';

const listing = { _id: new ObjectId(), askingPrice: 10_000, trades: { allowed: true, rules: '' } } as StoredListing;
const buyer = { name: 'Levan', phone: '+995555000000', telegramUserId: 1, telegramChatId: 2, verifiedAt: new Date() };
const conversation = { _id: new ObjectId(), buyer } as StoredConversation;
const input = { item: 'Honda Fit 2012, 150,000 km, good condition', cash_from_buyer: 2_000, cash_from_seller: 0, viewing_time: 'Saturday 11:00' };
const submit = (chat = conversation, car = listing) => submitTradeService({ listing: car, conversation: chat, input });

describe('submitTradeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(negotiationRepository.find).mockResolvedValue(null);
    vi.mocked(reviewTradeService).mockResolvedValue({ data: { verdict: 'forward', reason: 'A car of real value.' }, status: 200 });
    vi.mocked(sendDealService).mockResolvedValue({ data: { result: 'sent' }, status: 200 });
  });

  it('sends a sensible trade to the seller as a trade deal', async () => {
    expect((await submit()).data).toMatchObject({ result: 'sent' });
    expect(sendDealService).toHaveBeenCalledWith({
      listing, conversation, kind: 'trade', price: 2_000, viewingTime: 'Saturday 11:00',
      trade: { item: input.item, cashFromBuyer: 2_000, cashFromSeller: 0 },
    });
  });

  it.each(['absurd', 'scam'] as const)('never sends a trade the check calls %s', async (verdict) => {
    vi.mocked(reviewTradeService).mockResolvedValue({ data: { verdict, reason: 'x' }, status: 200 });

    expect((await submit()).data).toMatchObject({ result: verdict === 'scam' ? 'scam_pattern' : 'not_worth_sending' });
    expect(sendDealService).not.toHaveBeenCalled();
  });

  it('stops on the code rules without asking the model', async () => {
    expect((await submit(conversation, { ...listing, trades: { allowed: false, rules: '' } })).data).toMatchObject({ result: 'trades_not_accepted' });
    expect(reviewTradeService).not.toHaveBeenCalled();
  });

  it('needs a verified buyer, and one deal per buyer and car', async () => {
    expect((await submit({ ...conversation, buyer: null })).data).toMatchObject({ result: 'needs_verification' });
    expect(conversationRepository.requestVerification).toHaveBeenCalledWith(conversation._id);
    vi.mocked(negotiationRepository.find).mockResolvedValue({ dealId: new ObjectId() } as StoredNegotiation);
    expect((await submit()).data).toMatchObject({ result: 'deal_sent' });
    expect(reviewTradeService).not.toHaveBeenCalled();
  });
});
