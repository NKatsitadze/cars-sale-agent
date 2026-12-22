import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/lib/telegram', () => ({ telegram: { answerCallbackQuery: vi.fn(), editMessageText: vi.fn(), editMessageReplyMarkup: vi.fn() } }));
vi.mock('@/features/auth/repository/user', () => ({ userRepository: { findById: vi.fn() } }));
vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findById: vi.fn(), confirm: vi.fn() } }));
vi.mock('@/features/listings/service/change-listing-status.service', () => ({ changeListingStatusService: vi.fn() }));

import { userRepository } from '@/features/auth/repository/user';
import { type StoredUser } from '@/features/auth/types/user';
import { listingRepository } from '@/features/listings/repository/listing';
import { changeListingStatusService } from '@/features/listings/service/change-listing-status.service';
import { type StoredListing } from '@/features/listings/types/listing';
import { listingButtons } from '@/features/telegram/utils/listing-buttons';
import { telegram } from '@/shared/lib/telegram';

import { handleListingButtonService } from './handle-listing-button.service';

const ID = '6b2a0000000000000000b001';
const listing = { _id: new ObjectId(ID), sellerId: new ObjectId(), status: 'active' } as StoredListing;
const message = { chatId: 7, messageId: 3, text: 'Still for sale?' };
const tap = (choice: string) => handleListingButtonService({ callbackQueryId: 'q', data: `listing:${ID}:${choice}`, message });

describe('handleListingButtonService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findById).mockResolvedValue(listing);
    vi.mocked(userRepository.findById).mockResolvedValue({ telegramChatId: 7 } as StoredUser);
  });

  it('Still for sale: confirms the details and removes the buttons', async () => {
    expect(await tap('keep')).toEqual({ data: { handled: true }, status: 200 });

    expect(listingRepository.confirm).toHaveBeenCalledWith(listing._id);
    expect(changeListingStatusService).not.toHaveBeenCalled();
    expect(telegram.editMessageText).toHaveBeenCalledWith(7, 3, expect.stringContaining('Your link stays live'), undefined);
  });

  it('Pause: pauses the car and offers Resume', async () => {
    await tap('pause');

    expect(changeListingStatusService).toHaveBeenCalledWith({ listing, status: 'paused' });
    expect(telegram.editMessageText).toHaveBeenCalledWith(7, 3, expect.stringContaining('⏸ Paused'), listingButtons(ID, 'paused'));
  });

  it.each([
    { choice: 'sold', status: 'sold' },
    { choice: 'resume', status: 'active' },
  ])('$choice sets the car to $status', async ({ choice, status }) => {
    await tap(choice);

    expect(changeListingStatusService).toHaveBeenCalledWith({ listing, status });
  });

  it("refuses a tap from another chat than the seller's", async () => {
    vi.mocked(userRepository.findById).mockResolvedValue({ telegramChatId: 999 } as StoredUser);

    expect(await tap('sold')).toEqual({ data: { handled: false }, status: 200 });
    expect(telegram.answerCallbackQuery).toHaveBeenCalledWith('q', 'This button no longer works.');
    expect(changeListingStatusService).not.toHaveBeenCalled();
  });

  it('leaves a sold car sold, and removes the old buttons', async () => {
    vi.mocked(listingRepository.findById).mockResolvedValue({ ...listing, status: 'sold' });

    await tap('resume');

    expect(telegram.answerCallbackQuery).toHaveBeenCalledWith('q', 'This car is already marked as sold.');
    expect(telegram.editMessageReplyMarkup).toHaveBeenCalledWith(7, 3);
    expect(changeListingStatusService).not.toHaveBeenCalled();
  });

  it('ignores unknown buttons and missing cars', async () => {
    expect((await handleListingButtonService({ callbackQueryId: 'q', data: 'listing:nope:keep', message })).data).toEqual({ handled: false });
    vi.mocked(listingRepository.findById).mockResolvedValue(null);
    expect((await tap('keep')).data).toEqual({ handled: false });
  });
});
