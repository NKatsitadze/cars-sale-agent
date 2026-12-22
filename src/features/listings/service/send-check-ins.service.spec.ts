import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/auth/repository/user', () => ({ userRepository: { findById: vi.fn() } }));
vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findDueForCheckIn: vi.fn(), markCheckInSent: vi.fn() } }));
vi.mock('@/shared/lib/telegram', () => ({ telegram: { sendMessage: vi.fn() } }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));

import { userRepository } from '@/features/auth/repository/user';
import { type StoredUser } from '@/features/auth/types/user';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';
import { listingButtons } from '@/features/telegram/utils/listing-buttons';
import { telegram } from '@/shared/lib/telegram';

import { sendCheckInsService } from './send-check-ins.service';

const now = new Date('2026-12-30T10:00:00Z');
const listing = { _id: new ObjectId(), sellerId: new ObjectId(), car: { make: 'Toyota', model: 'Prius', year: 2015 } } as StoredListing;

describe('sendCheckInsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findDueForCheckIn).mockResolvedValue([listing]);
    vi.mocked(userRepository.findById).mockResolvedValue({ telegramChatId: 7 } as StoredUser);
  });

  it('asks sellers of cars unconfirmed for 2 weeks "still for sale?", then marks the check-in sent', async () => {
    expect((await sendCheckInsService({ now })).data).toEqual({ sent: 1 });

    expect(listingRepository.findDueForCheckIn).toHaveBeenCalledWith(new Date('2026-12-16T10:00:00Z'), 50);
    expect(telegram.sendMessage).toHaveBeenCalledWith(7, expect.stringMatching(/^Is your Toyota Prius 2015 still for sale\?/), listingButtons(listing._id.toString(), 'check-in'));
    expect(listingRepository.markCheckInSent).toHaveBeenCalledWith(listing._id, now);
  });

  it('leaves a check-in that could not be sent for the next run', async () => {
    vi.mocked(telegram.sendMessage).mockRejectedValue(new Error('telegram down'));

    expect((await sendCheckInsService({ now })).data).toEqual({ sent: 0 });
    expect(listingRepository.markCheckInSent).not.toHaveBeenCalled();
  });
});
