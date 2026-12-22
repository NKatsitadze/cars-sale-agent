import { beforeEach, describe, expect, it, vi } from 'vitest';

const envValues = vi.hoisted(() => ({ NODE_ENV: 'development' }));
vi.mock('@/shared/lib/env', () => ({ env: { get: () => envValues } }));
vi.mock('@/features/telegram/service/handle-start.service', () => ({ handleStartService: vi.fn() }));
vi.mock('@/features/telegram/service/handle-contact.service', () => ({ handleContactService: vi.fn() }));
vi.mock('@/features/telegram/service/handle-deal-button.service', () => ({ handleDealButtonService: vi.fn() }));
vi.mock('@/features/telegram/service/handle-listing-button.service', () => ({ handleListingButtonService: vi.fn() }));
vi.mock('@/features/telegram/service/send-deal-message.service', () => ({ sendDealMessageService: vi.fn() }));

import { DEMO_DEAL } from '@/features/telegram/constants/telegram';
import { handleContactService } from '@/features/telegram/service/handle-contact.service';
import { handleDealButtonService } from '@/features/telegram/service/handle-deal-button.service';
import { handleListingButtonService } from '@/features/telegram/service/handle-listing-button.service';
import { handleStartService } from '@/features/telegram/service/handle-start.service';
import { sendDealMessageService } from '@/features/telegram/service/send-deal-message.service';

import { handleUpdateService } from './handle-update.service';

const HANDLED = { data: { handled: true }, status: 200 };
const IGNORED = { data: { handled: false }, status: 200 };
const message = (extra: object, type = 'private') => ({ message_id: 3, chat: { id: 7, type }, from: { id: 42, first_name: 'Nika' }, ...extra });
const run = (update: object) => handleUpdateService({ update: { update_id: 1, ...update } });

describe('handleUpdateService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    envValues.NODE_ENV = 'development';
    for (const service of [handleStartService, handleContactService, handleDealButtonService]) vi.mocked(service).mockResolvedValue(HANDLED);
  });

  it('routes /start to the start handler', async () => {
    await expect(run({ message: message({ text: ' /start abc ' }) })).resolves.toEqual(HANDLED);
    expect(handleStartService).toHaveBeenCalledWith({ chatId: 7, from: { id: 42, firstName: 'Nika' }, text: '/start abc' });
  });

  it('routes a shared contact to the contact handler', async () => {
    await run({ message: message({ contact: { phone_number: '995', user_id: 42 } }) });
    expect(handleContactService).toHaveBeenCalledWith({ chatId: 7, fromId: 42, contact: { phoneNumber: '995', userId: 42 } });
  });

  it('routes a button tap with its message to the deal button handler', async () => {
    await run({ callback_query: { id: 'q', from: { id: 42, first_name: '' }, data: 'deal:demo:sold', message: message({ text: 'Deal' }) } });
    expect(handleDealButtonService).toHaveBeenCalledWith({ callbackQueryId: 'q', data: 'deal:demo:sold', message: { chatId: 7, messageId: 3, text: 'Deal' } });
  });

  it('routes a car check-in button to the listing button handler', async () => {
    const data = 'listing:6b2a0000000000000000b001:keep';
    await run({ callback_query: { id: 'q', from: { id: 42, first_name: '' }, data, message: message({ text: 'Still for sale?' }) } });
    expect(handleListingButtonService).toHaveBeenCalledWith({ callbackQueryId: 'q', data, message: { chatId: 7, messageId: 3, text: 'Still for sale?' } });
    expect(handleDealButtonService).not.toHaveBeenCalled();
  });

  it('sends the demo deal outside production only', async () => {
    await expect(run({ message: message({ text: '/demo_deal' }) })).resolves.toEqual(HANDLED);
    expect(sendDealMessageService).toHaveBeenCalledWith({ chatId: 7, deal: DEMO_DEAL });

    vi.clearAllMocks();
    envValues.NODE_ENV = 'production';
    await expect(run({ message: message({ text: '/demo_deal' }) })).resolves.toEqual(IGNORED);
    expect(sendDealMessageService).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'group chats', update: { message: message({ text: '/start abc' }, 'group') } },
    { name: 'other text', update: { message: message({ text: 'hello' }) } },
    { name: 'messages without a sender', update: { message: { message_id: 3, chat: { id: 7, type: 'private' }, text: '/start' } } },
    { name: 'other update types', update: {} },
  ])('ignores $name', async ({ update }) => {
    await expect(run(update)).resolves.toEqual(IGNORED);
    expect(handleStartService).not.toHaveBeenCalled();
  });
});
