import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { setDealStatus: vi.fn() } }));
vi.mock('@/shared/lib/telegram', () => ({ telegram: { sendMessage: vi.fn() } }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type StoredDeal } from '@/features/deals/types/deal';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { telegram } from '@/shared/lib/telegram';

import { notifyBuyerService } from './notify-buyer.service';

const deal = { conversationId: new ObjectId(), kind: 'offer', price: 9_000, currency: 'USD', buyer: { telegramChatId: 5 } } as StoredDeal;

describe('notifyBuyerService', () => {
  beforeEach(() => vi.clearAllMocks());

  it("updates the buyer's page and messages them in Telegram", async () => {
    expect((await notifyBuyerService({ deal, notice: 'declined', carTitle: 'Toyota Prius 2015' })).data).toEqual({ told: true });

    expect(conversationRepository.setDealStatus).toHaveBeenCalledWith(deal.conversationId, 'declined');
    expect(telegram.sendMessage).toHaveBeenCalledWith(5, 'The seller of the Toyota Prius 2015 declined your offer of 9,000 USD. Thanks for your interest.');
  });

  it('only updates the page for a buyer verified by SMS (no Telegram chat to write to)', async () => {
    const smsDeal = { ...deal, buyer: { ...deal.buyer, telegramChatId: null } } as StoredDeal;

    expect((await notifyBuyerService({ deal: smsDeal, notice: 'in-progress', carTitle: 'car' })).data).toEqual({ told: false });
    expect(conversationRepository.setDealStatus).toHaveBeenCalledWith(deal.conversationId, 'in-progress');
    expect(telegram.sendMessage).not.toHaveBeenCalled();
  });

  it("doesn't fail when the buyer blocked the bot, only reports it", async () => {
    const error = new Error('403 blocked');
    vi.mocked(telegram.sendMessage).mockRejectedValue(error);

    expect((await notifyBuyerService({ deal, notice: 'expired', carTitle: 'car' })).data).toEqual({ told: false });
    expect(sendServerErrorToSentry).toHaveBeenCalledWith(error, { source: 'notify-buyer' });
  });
});
