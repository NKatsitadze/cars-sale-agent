import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findBySlug: vi.fn() } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { findForDevice: vi.fn() } }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type StoredConversation } from '@/features/chat/types/chat';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';

import { findOpenChatService } from './find-open-chat.service';

const listing = { _id: new ObjectId(), status: 'active' } as StoredListing;
const conversation = { _id: new ObjectId() } as StoredConversation;

describe('findOpenChatService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findBySlug).mockResolvedValue(listing);
    vi.mocked(conversationRepository.findForDevice).mockResolvedValue(conversation);
  });

  it("returns the car and this device's chat", async () => {
    expect(await findOpenChatService('s', 'd1')).toEqual({ data: { listing, conversation }, status: 200 });
    expect(conversationRepository.findForDevice).toHaveBeenCalledWith(listing._id, 'd1');
  });

  it.each([
    { name: 'an unknown car', setup: () => vi.mocked(listingRepository.findBySlug).mockResolvedValue(null), device: 'd1', error: 'NOT_FOUND', status: 404 },
    { name: 'a paused car', setup: () => vi.mocked(listingRepository.findBySlug).mockResolvedValue({ ...listing, status: 'paused' }), device: 'd1', error: 'LISTING_CLOSED', status: 409 },
    { name: 'no device cookie', setup: () => undefined, device: undefined, error: 'NO_CHAT', status: 409 },
    { name: 'no chat yet', setup: () => vi.mocked(conversationRepository.findForDevice).mockResolvedValue(null), device: 'd1', error: 'NO_CHAT', status: 409 },
  ])('refuses $name', async ({ setup, device, error, status }) => {
    setup();

    expect(await findOpenChatService('s', device)).toEqual({ data: { error }, status });
  });
});
