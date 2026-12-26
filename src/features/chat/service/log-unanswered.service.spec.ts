import { ObjectId } from 'mongodb';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/repository/unanswered-question', () => ({ unansweredQuestionRepository: { add: vi.fn() } }));

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { type AgentToolContext } from '@/features/chat/types/chat';

import { logUnansweredService } from './log-unanswered.service';

describe('logUnansweredService', () => {
  it('stores the question for the seller and tells the agent what to say', async () => {
    const listingId = new ObjectId();
    const context = { listing: { _id: listingId }, conversation: {} } as AgentToolContext;

    const { data } = await logUnansweredService({ ...context, input: { question: 'Was the timing belt changed?' } });

    expect(unansweredQuestionRepository.add).toHaveBeenCalledWith(listingId, 'Was the timing belt changed?');
    expect(data).toMatchObject({ result: 'logged' });
  });

  it("doesn't pass an offer on as a question", async () => {
    vi.clearAllMocks();
    const context = { listing: { _id: new ObjectId() }, conversation: {} } as AgentToolContext;

    const { data } = await logUnansweredService({ ...context, input: { question: 'Would the seller take 5,000 USD?' } });

    expect(data).toMatchObject({ result: 'not_logged', next: expect.stringContaining('make_offer') });
    expect(unansweredQuestionRepository.add).not.toHaveBeenCalled();
  });
});
