import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/telegram/service/consume-seller-link.service', () => ({ consumeSellerLinkService: vi.fn() }));
vi.mock('@/features/auth/repository/user', () => ({ userRepository: { upsertFromTelegram: vi.fn() } }));
vi.mock('@/features/auth/repository/session', () => ({ sessionRepository: { save: vi.fn() } }));
vi.mock('@/features/auth/utils/auth-cookies', () => ({ setAccessTokenCookie: vi.fn() }));
vi.mock('@/shared/lib/jose', () => ({ signToken: vi.fn(async () => 'signed-jwt') }));

import { sessionRepository } from '@/features/auth/repository/session';
import { userRepository } from '@/features/auth/repository/user';
import { setAccessTokenCookie } from '@/features/auth/utils/auth-cookies';
import { consumeSellerLinkService } from '@/features/telegram/service/consume-seller-link.service';
import { signToken } from '@/shared/lib/jose';

import { telegramSignInService } from './telegram-sign-in.service';

const userId = new ObjectId();
const storedUser = { _id: userId, name: 'Nika', telegramUserId: 42, telegramChatId: 7, role: 'user' as const, createdAt: new Date(), updatedAt: new Date() };
const publicUser = { id: userId.toString(), name: 'Nika', role: 'user' };

describe('telegramSignInService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(consumeSellerLinkService).mockResolvedValue({ data: { telegramUserId: 42, chatId: 7, firstName: 'Nika' }, status: 200 });
    vi.mocked(userRepository.upsertFromTelegram).mockResolvedValue(storedUser);
  });

  it('upserts the seller, stores a session and sets the cookie', async () => {
    await expect(telegramSignInService({ token: 't' })).resolves.toEqual({ data: { user: publicUser }, status: 200 });

    expect(consumeSellerLinkService).toHaveBeenCalledWith({ token: 't' });
    expect(userRepository.upsertFromTelegram).toHaveBeenCalledWith({ telegramUserId: 42, telegramChatId: 7, name: 'Nika' });
    expect(sessionRepository.save).toHaveBeenCalledWith({ sessionId: expect.stringMatching(/^[a-f0-9]{64}$/), user: publicUser, createdAt: expect.any(Number) }, 604_800);
    expect(signToken).toHaveBeenCalledWith({ sessionId: expect.any(String) }, 2_592_000);
    expect(setAccessTokenCookie).toHaveBeenCalledWith('signed-jwt');
  });

  it('names a seller without a Telegram first name "Seller"', async () => {
    vi.mocked(consumeSellerLinkService).mockResolvedValue({ data: { telegramUserId: 42, chatId: 7, firstName: '' }, status: 200 });

    await telegramSignInService({ token: 't' });

    expect(userRepository.upsertFromTelegram).toHaveBeenCalledWith(expect.objectContaining({ name: 'Seller' }));
  });

  it('passes a refused link through without creating anything', async () => {
    vi.mocked(consumeSellerLinkService).mockResolvedValue({ data: { error: 'LINK_NOT_CONFIRMED' }, status: 401 });

    await expect(telegramSignInService({ token: 't' })).resolves.toEqual({ data: { error: 'LINK_NOT_CONFIRMED' }, status: 401 });
    expect(userRepository.upsertFromTelegram).not.toHaveBeenCalled();
    expect(sessionRepository.save).not.toHaveBeenCalled();
    expect(setAccessTokenCookie).not.toHaveBeenCalled();
  });

  it('fails loudly if the upsert returns nothing, before any session exists', async () => {
    vi.mocked(userRepository.upsertFromTelegram).mockResolvedValue(null);

    await expect(telegramSignInService({ token: 't' })).rejects.toThrow('Seller upsert returned no document');
    expect(sessionRepository.save).not.toHaveBeenCalled();
  });
});
