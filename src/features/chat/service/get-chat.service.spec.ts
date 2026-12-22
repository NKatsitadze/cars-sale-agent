import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findBySlug: vi.fn() } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { findForDevice: vi.fn() } }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type StoredConversation } from '@/features/chat/types/chat';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { getChatService } from './get-chat.service';

const listing = { _id: new ObjectId() } as StoredListing;
const EMPTY = { messages: [], verified: false, verificationRequested: false, dealStatus: null, ended: false };

describe('getChatService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findBySlug).mockResolvedValue(listing);
  });

  it("returns this device's chat", async () => {
    const conversation = { messages: [{ role: 'user', content: 'Hi' }], buyer: null, verificationRequested: false, dealStatus: null, status: 'open' };
    vi.mocked(conversationRepository.findForDevice).mockResolvedValue(conversation as unknown as StoredConversation);

    expect(await getChatService({ slug: 's', deviceId: 'd1' })).toEqual({ data: { chat: { ...EMPTY, messages: [{ role: 'buyer', text: 'Hi' }] } }, status: 200 });
    expect(conversationRepository.findForDevice).toHaveBeenCalledWith(listing._id, 'd1');
  });

  it('is empty for a device that has not chatted yet', async () => {
    expect(await getChatService({ slug: 's', deviceId: undefined })).toEqual({ data: { chat: EMPTY }, status: 200 });
    expect(conversationRepository.findForDevice).not.toHaveBeenCalled();
  });

  it('is a 404 for an unknown car', async () => {
    vi.mocked(listingRepository.findBySlug).mockResolvedValue(null);

    expect(await getChatService({ slug: 's', deviceId: 'd1' })).toEqual({ data: { error: 'NOT_FOUND' }, status: 404 });
  });
});
