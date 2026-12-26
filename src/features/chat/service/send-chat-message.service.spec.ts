import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findBySlug: vi.fn() } }));
vi.mock('@/features/chat/repository/chat-limit', () => ({ chatLimitRepository: { isOverLimit: vi.fn(), lock: vi.fn(), unlock: vi.fn() } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { findOrCreate: vi.fn(), findById: vi.fn() } }));
vi.mock('@/features/chat/service/agent-turn.service', () => ({ agentTurnService: vi.fn() }));
vi.mock('@/features/chat/service/refresh-facts.service', () => ({ refreshFactsService: vi.fn() }));
vi.mock('@/features/chat/utils/build-fact-sheet', () => ({ buildFactSheet: () => '<listing>facts</listing>' }));

import { chatLimitRepository } from '@/features/chat/repository/chat-limit';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { agentTurnService } from '@/features/chat/service/agent-turn.service';
import { refreshFactsService } from '@/features/chat/service/refresh-facts.service';
import { type StoredConversation } from '@/features/chat/types/chat';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { sendChatMessageService } from './send-chat-message.service';

const listing = { _id: new ObjectId(), status: 'active', confirmedAt: new Date(), createdAt: new Date(), updatedAt: new Date() } as StoredListing;
const conversation = {
  _id: new ObjectId(), status: 'open', buyerMessages: 3, messages: [], buyer: null, verificationRequested: false, dealStatus: null,
} as unknown as StoredConversation;
const send = () => sendChatMessageService({ slug: 'abc23defgh', deviceId: 'd1', ip: '1.2.3.4', text: 'Is it automatic?' });

describe('sendChatMessageService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findBySlug).mockResolvedValue(listing);
    vi.mocked(chatLimitRepository.isOverLimit).mockResolvedValue(false);
    vi.mocked(chatLimitRepository.lock).mockResolvedValue(true);
    vi.mocked(conversationRepository.findOrCreate).mockResolvedValue(conversation);
    vi.mocked(conversationRepository.findById).mockResolvedValue(conversation);
    vi.mocked(refreshFactsService).mockResolvedValue({ data: { update: null }, status: 200 });
  });

  it("runs one agent turn on this device's chat, then returns the saved chat", async () => {
    const { data, status } = await send();

    expect(status).toBe(200);
    expect(data).toEqual({ chat: { messages: [], verified: false, verificationRequested: false, dealStatus: null, ended: false } });
    expect(conversationRepository.findOrCreate).toHaveBeenCalledWith(listing._id, 'd1', '<listing>facts</listing>');
    expect(agentTurnService).toHaveBeenCalledWith({ listing, conversation, text: 'Is it automatic?', now: expect.any(Date), update: null });
    expect(chatLimitRepository.isOverLimit).toHaveBeenCalledWith('d1', '1.2.3.4');
    expect(chatLimitRepository.unlock).toHaveBeenCalledWith(conversation._id);
  });

  it.each([
    { name: 'an unknown car', setup: () => vi.mocked(listingRepository.findBySlug).mockResolvedValue(null), error: 'NOT_FOUND', status: 404 },
    { name: 'a sold car', setup: () => vi.mocked(listingRepository.findBySlug).mockResolvedValue({ ...listing, status: 'sold' }), error: 'LISTING_CLOSED', status: 409 },
    { name: 'too many messages', setup: () => vi.mocked(chatLimitRepository.isOverLimit).mockResolvedValue(true), error: 'RATE_LIMITED', status: 429 },
    {
      name: 'an ended chat', error: 'CHAT_ENDED', status: 409,
      setup: () => vi.mocked(conversationRepository.findOrCreate).mockResolvedValue({ ...conversation, status: 'ended' }),
    },
    {
      name: 'a full chat', error: 'CHAT_LIMIT', status: 409,
      setup: () => vi.mocked(conversationRepository.findOrCreate).mockResolvedValue({ ...conversation, buyerMessages: 40 }),
    },
    { name: 'a message while the last one is answered', setup: () => vi.mocked(chatLimitRepository.lock).mockResolvedValue(false), error: 'BUSY', status: 409 },
  ])('refuses $name without calling the model', async ({ setup, error, status }) => {
    setup();

    expect(await send()).toEqual({ data: { error }, status });
    expect(agentTurnService).not.toHaveBeenCalled();
  });

  it('hands the agent what the seller changed since this chat started', async () => {
    const update = { factSheet: '<listing>new</listing>', note: '(Changed: the asking price.)', flawsChanged: false };
    vi.mocked(refreshFactsService).mockResolvedValue({ data: { update }, status: 200 });
    await send();

    expect(refreshFactsService).toHaveBeenCalledWith({ listing, conversation });
    expect(agentTurnService).toHaveBeenCalledWith(expect.objectContaining({ update }));
  });

  it('frees the chat even when the turn fails', async () => {
    vi.mocked(agentTurnService).mockRejectedValue(new Error('anthropic down'));

    await expect(send()).rejects.toThrow('anthropic down');
    expect(chatLimitRepository.unlock).toHaveBeenCalledWith(conversation._id);
  });
});
