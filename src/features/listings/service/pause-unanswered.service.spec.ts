import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/auth/repository/user', () => ({ userRepository: { findById: vi.fn() } }));
vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findUnansweredCheckIns: vi.fn() } }));
vi.mock('@/features/listings/service/change-listing-status.service', () => ({ changeListingStatusService: vi.fn() }));
vi.mock('@/shared/lib/telegram', () => ({ telegram: { sendMessage: vi.fn() } }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));

import { userRepository } from '@/features/auth/repository/user';
import { type StoredUser } from '@/features/auth/types/user';
import { listingRepository } from '@/features/listings/repository/listing';
import { changeListingStatusService } from '@/features/listings/service/change-listing-status.service';
import { type StoredListing } from '@/features/listings/types/listing';
import { listingButtons } from '@/features/telegram/utils/listing-buttons';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { telegram } from '@/shared/lib/telegram';

import { pauseUnansweredService } from './pause-unanswered.service';

const now = new Date('2026-12-30T10:00:00Z');
const listing = { _id: new ObjectId(), sellerId: new ObjectId(), car: { make: 'Toyota', model: 'Prius', year: 2015 } } as StoredListing;

describe('pauseUnansweredService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findUnansweredCheckIns).mockResolvedValue([listing]);
    vi.mocked(userRepository.findById).mockResolvedValue({ telegramChatId: 7 } as StoredUser);
    vi.mocked(telegram.sendMessage).mockResolvedValue(1);
  });

  it('pauses cars whose check-in went unanswered for 3 days and offers Resume', async () => {
    expect((await pauseUnansweredService({ now })).data).toEqual({ paused: 1 });

    expect(listingRepository.findUnansweredCheckIns).toHaveBeenCalledWith(new Date('2026-12-27T10:00:00Z'), 50);
    expect(changeListingStatusService).toHaveBeenCalledWith({ listing, status: 'paused' });
    expect(telegram.sendMessage).toHaveBeenCalledWith(7, expect.stringContaining('We paused the link'), listingButtons(listing._id.toString(), 'paused'));
  });

  it('still pauses when the seller cannot be messaged', async () => {
    vi.mocked(telegram.sendMessage).mockRejectedValue(new Error('blocked'));

    expect((await pauseUnansweredService({ now })).data).toEqual({ paused: 1 });
    expect(sendServerErrorToSentry).toHaveBeenCalled();
  });
});
