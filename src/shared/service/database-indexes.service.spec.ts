import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/auth/repository/user', () => ({ userRepository: { ensureIndexes: vi.fn() } }));
vi.mock('@/features/notes/repository/note', () => ({ noteRepository: { ensureIndexes: vi.fn() } }));
vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { ensureIndexes: vi.fn() } }));
vi.mock('@/features/listings/repository/listing-floor', () => ({ listingFloorRepository: { ensureIndexes: vi.fn() } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { ensureIndexes: vi.fn() } }));
vi.mock('@/features/chat/repository/unanswered-question', () => ({ unansweredQuestionRepository: { ensureIndexes: vi.fn() } }));
vi.mock('@/features/negotiation/repository/negotiation', () => ({ negotiationRepository: { ensureIndexes: vi.fn() } }));
vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { ensureIndexes: vi.fn() } }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));

import { userRepository } from '@/features/auth/repository/user';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { dealRepository } from '@/features/deals/repository/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { noteRepository } from '@/features/notes/repository/note';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';

import { ensureDatabaseIndexes } from './database-indexes.service';

describe('ensureDatabaseIndexes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('ensures every repository\'s indexes', async () => {
    await ensureDatabaseIndexes();

    expect(userRepository.ensureIndexes).toHaveBeenCalled();
    expect(noteRepository.ensureIndexes).toHaveBeenCalled();
    expect(listingRepository.ensureIndexes).toHaveBeenCalled();
    expect(listingFloorRepository.ensureIndexes).toHaveBeenCalled();
    for (const repository of [conversationRepository, negotiationRepository, dealRepository, unansweredQuestionRepository]) {
      expect(repository.ensureIndexes).toHaveBeenCalled();
    }
    expect(sendServerErrorToSentry).not.toHaveBeenCalled();
  });

  it('reports a failure without throwing, so the server still boots', async () => {
    const error = new Error('mongo down');
    vi.mocked(userRepository.ensureIndexes).mockRejectedValue(error);

    await expect(ensureDatabaseIndexes()).resolves.toBeUndefined();
    expect(sendServerErrorToSentry).toHaveBeenCalledWith(error, { source: 'database-indexes' });
  });
});
