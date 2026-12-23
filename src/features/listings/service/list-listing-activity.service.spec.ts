import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/deals/repository/deal', () => ({ dealRepository: { countOpenByListing: vi.fn() } }));
vi.mock('@/features/chat/repository/unanswered-question', () => ({ unansweredQuestionRepository: { countByListing: vi.fn() } }));

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { dealRepository } from '@/features/deals/repository/deal';

import { listListingActivityService } from './list-listing-activity.service';

const first = new ObjectId().toHexString();
const second = new ObjectId().toHexString();

describe('listListingActivityService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('gives every car its open deals and unanswered questions, zero when there are none', async () => {
    vi.mocked(dealRepository.countOpenByListing).mockResolvedValue({ [first]: 2 });
    vi.mocked(unansweredQuestionRepository.countByListing).mockResolvedValue({ [second]: 3 });

    const { data, status } = await listListingActivityService({ listingIds: [first, second] });

    expect(status).toBe(200);
    expect(data).toEqual({ activity: { [first]: { openDeals: 2, unanswered: 0 }, [second]: { openDeals: 0, unanswered: 3 } } });
    expect(dealRepository.countOpenByListing).toHaveBeenCalledWith([new ObjectId(first), new ObjectId(second)]);
  });

  it('skips the database when the seller has no cars', async () => {
    const { data } = await listListingActivityService({ listingIds: [] });

    expect(data).toEqual({ activity: {} });
    expect(dealRepository.countOpenByListing).not.toHaveBeenCalled();
  });
});
