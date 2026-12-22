import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/listings/repository/listing', () => ({ listingRepository: { findBySlug: vi.fn() } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { findForDevice: vi.fn(), setBuyer: vi.fn() } }));
vi.mock('@/features/telegram/service/consume-buyer-link.service', () => ({ consumeBuyerLinkService: vi.fn() }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type StoredConversation } from '@/features/chat/types/chat';
import { listingRepository } from '@/features/listings/repository/listing';
import { type StoredListing } from '@/features/listings/types/listing';
import { consumeBuyerLinkService } from '@/features/telegram/service/consume-buyer-link.service';

import { verifyBuyerService } from './verify-buyer.service';

const listing = { _id: new ObjectId(), status: 'active' } as StoredListing;
const conversation = { _id: new ObjectId(), messages: [], buyer: null, verificationRequested: true, dealStatus: null, status: 'open' } as unknown as StoredConversation;
const identity = { telegramUserId: 42, chatId: 7, firstName: 'Levan', phone: '+995555000000' };
const verify = () => verifyBuyerService({ slug: 's', deviceId: 'd1', token: 't' });

describe('verifyBuyerService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingRepository.findBySlug).mockResolvedValue(listing);
    vi.mocked(conversationRepository.findForDevice).mockResolvedValue(conversation);
    vi.mocked(consumeBuyerLinkService).mockResolvedValue({ data: identity, status: 200 });
  });

  it("attaches the buyer's verified phone to this device's chat", async () => {
    const { data, status } = await verify();

    expect(status).toBe(200);
    expect(data).toMatchObject({ chat: { verified: true } });
    expect(conversationRepository.setBuyer).toHaveBeenCalledWith(conversation._id, {
      name: 'Levan', phone: '+995555000000', verifiedBy: 'telegram', telegramUserId: 42, telegramChatId: 7, verifiedAt: expect.any(Date),
    });
  });

  it('does not use up a link when the chat is already verified', async () => {
    vi.mocked(conversationRepository.findForDevice).mockResolvedValue({ ...conversation, buyer: { ...identity } as unknown as StoredConversation['buyer'] });

    expect((await verify()).status).toBe(200);
    expect(consumeBuyerLinkService).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'an unknown car', setup: () => vi.mocked(listingRepository.findBySlug).mockResolvedValue(null), error: 'NOT_FOUND', status: 404 },
    { name: 'a paused car', setup: () => vi.mocked(listingRepository.findBySlug).mockResolvedValue({ ...listing, status: 'paused' }), error: 'LISTING_CLOSED', status: 409 },
    { name: 'a device with no chat', setup: () => vi.mocked(conversationRepository.findForDevice).mockResolvedValue(null), error: 'NO_CHAT', status: 409 },
    {
      name: 'an unconfirmed link', error: 'LINK_NOT_CONFIRMED', status: 409,
      setup: () => vi.mocked(consumeBuyerLinkService).mockResolvedValue({ data: { error: 'LINK_NOT_CONFIRMED' }, status: 409 }),
    },
  ])('refuses $name (never with a 401)', async ({ setup, error, status }) => {
    setup();

    expect(await verify()).toEqual({ data: { error }, status });
    expect(conversationRepository.setBuyer).not.toHaveBeenCalled();
  });

  it('refuses a request without a device cookie', async () => {
    expect(await verifyBuyerService({ slug: 's', deviceId: undefined, token: 't' })).toEqual({ data: { error: 'NO_CHAT' }, status: 409 });
  });
});
