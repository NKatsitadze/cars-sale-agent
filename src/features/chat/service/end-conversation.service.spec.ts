import { ObjectId } from 'mongodb';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { end: vi.fn() } }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type AgentToolContext } from '@/features/chat/types/chat';

import { endConversationService } from './end-conversation.service';

describe('endConversationService', () => {
  it('closes the chat with the reason', async () => {
    const conversationId = new ObjectId();
    const context = { listing: {}, conversation: { _id: conversationId } } as AgentToolContext;

    const { data } = await endConversationService({ ...context, input: { reason: 'abusive' } });

    expect(conversationRepository.end).toHaveBeenCalledWith(conversationId, 'abusive');
    expect(data).toMatchObject({ result: 'ended' });
  });
});
