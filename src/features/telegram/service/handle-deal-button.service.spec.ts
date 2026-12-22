import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/lib/telegram', () => ({ telegram: { answerCallbackQuery: vi.fn(), editMessageText: vi.fn(), editMessageReplyMarkup: vi.fn() } }));
vi.mock('@/features/deals/service/decide-deal.service', () => ({ decideDealService: vi.fn() }));

import { decideDealService } from '@/features/deals/service/decide-deal.service';
import { dealButtons } from '@/features/telegram/utils/deal-buttons';
import { telegram } from '@/shared/lib/telegram';

import { handleDealButtonService } from './handle-deal-button.service';

const DEAL = '6b2a0000000000000000c001';
const message = { chatId: 7, messageId: 3, text: 'Deal text' };
const tap = (data: string) => handleDealButtonService({ callbackQueryId: 'q', data, message });

describe('handleDealButtonService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(decideDealService).mockResolvedValue({ data: { status: 'in-progress', changed: true }, status: 200 });
  });

  it("records the seller's decision from their chat, then shows the outcome and the next buttons", async () => {
    expect(await tap(`deal:${DEAL}:progress`)).toEqual({ data: { handled: true }, status: 200 });

    expect(decideDealService).toHaveBeenCalledWith({ dealId: DEAL, decision: 'progress', sellerChatId: 7 });
    expect(telegram.answerCallbackQuery).toHaveBeenCalledWith('q');
    expect(telegram.editMessageText).toHaveBeenCalledWith(7, 3, expect.stringMatching(/^Deal text\n\n📞 In progress/), dealButtons(DEAL, 'in-progress'));
  });

  it.each([
    { choice: 'decline', outcome: '❌ You declined this deal. The buyer has been told.' },
    { choice: 'sold', outcome: '✅ Sold to this buyer. Your link now shows the car as sold.' },
    { choice: 'fell-through', outcome: "↩️ Didn't work out. Your car stays for sale." },
  ])('$choice: adds the outcome and removes the buttons', async ({ choice, outcome }) => {
    await tap(`deal:${DEAL}:${choice}`);

    expect(telegram.editMessageText).toHaveBeenCalledWith(7, 3, `Deal text\n\n${outcome}`, undefined);
  });

  it('says so when the deal already moved on, and fixes the buttons to match', async () => {
    vi.mocked(decideDealService).mockResolvedValue({ data: { status: 'expired', changed: false }, status: 200 });

    expect(await tap(`deal:${DEAL}:progress`)).toEqual({ data: { handled: false }, status: 200 });
    expect(telegram.answerCallbackQuery).toHaveBeenCalledWith('q', 'This deal is already expired.');
    expect(telegram.editMessageReplyMarkup).toHaveBeenCalledWith(7, 3, undefined);
    expect(telegram.editMessageText).not.toHaveBeenCalled();
  });

  it('keeps the in-progress buttons on a stale tap of a deal in progress', async () => {
    vi.mocked(decideDealService).mockResolvedValue({ data: { status: 'in-progress', changed: false }, status: 200 });

    await tap(`deal:${DEAL}:decline`);

    expect(telegram.editMessageReplyMarkup).toHaveBeenCalledWith(7, 3, dealButtons(DEAL, 'in-progress'));
  });

  it("refuses a tap the deals feature won't accept (another chat, unknown deal)", async () => {
    vi.mocked(decideDealService).mockResolvedValue({ data: { error: 'FORBIDDEN' }, status: 403 });

    await tap(`deal:${DEAL}:sold`);

    expect(telegram.answerCallbackQuery).toHaveBeenCalledWith('q', 'This button no longer works.');
    expect(telegram.editMessageText).not.toHaveBeenCalled();
  });

  it('only shows the flow for the development demo deal, recording nothing', async () => {
    await tap('deal:demo:progress');

    expect(decideDealService).not.toHaveBeenCalled();
    expect(telegram.editMessageText).toHaveBeenCalledWith(7, 3, expect.stringContaining('In progress'), dealButtons('demo', 'in-progress'));
  });

  it.each([{ data: 'deal:demo:accept', source: message }, { data: `deal:${DEAL}:sold`, source: undefined }])(
    'answers an unknown or orphaned button without doing anything',
    async ({ data, source }) => {
      expect(await handleDealButtonService({ callbackQueryId: 'q', data, message: source })).toEqual({ data: { handled: false }, status: 200 });
      expect(telegram.answerCallbackQuery).toHaveBeenCalledWith('q', 'This button no longer works.');
      expect(decideDealService).not.toHaveBeenCalled();
    },
  );
});
