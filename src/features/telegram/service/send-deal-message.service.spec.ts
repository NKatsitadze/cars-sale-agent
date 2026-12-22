import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/lib/telegram', () => ({ telegram: { sendMessage: vi.fn() } }));

import { DEMO_DEAL } from '@/features/telegram/constants/telegram';
import { buildDealMessage } from '@/features/telegram/utils/build-deal-message';
import { telegram } from '@/shared/lib/telegram';

import { sendDealMessageService } from './send-deal-message.service';

describe('sendDealMessageService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends the built deal message with its buttons to the seller chat', async () => {
    const { text, replyMarkup } = buildDealMessage(DEMO_DEAL);
    vi.mocked(telegram.sendMessage).mockResolvedValue(55);

    await expect(sendDealMessageService({ chatId: 7, deal: DEMO_DEAL })).resolves.toEqual({ data: { messageId: 55 }, status: 200 });
    expect(telegram.sendMessage).toHaveBeenCalledWith(7, text, replyMarkup);
  });

  it('lets Telegram errors propagate', async () => {
    vi.mocked(telegram.sendMessage).mockRejectedValue(new Error('blocked'));

    await expect(sendDealMessageService({ chatId: 7, deal: DEMO_DEAL })).rejects.toThrow('blocked');
  });
});
