import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/lib/env', () => ({ env: { get: () => ({ JWT_SECRET: 's'.repeat(32) }) } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { setBuyer: vi.fn() } }));
vi.mock('@/features/chat/repository/sms-code', () => ({ smsCodeRepository: { find: vi.fn(), save: vi.fn(), delete: vi.fn() } }));
vi.mock('@/features/chat/service/find-open-chat.service', () => ({ findOpenChatService: vi.fn() }));

import { conversationRepository } from '@/features/chat/repository/conversation';
import { smsCodeRepository } from '@/features/chat/repository/sms-code';
import { findOpenChatService } from '@/features/chat/service/find-open-chat.service';
import { type AgentToolContext, type SmsCodeRecord } from '@/features/chat/types/chat';
import { hashSmsCode } from '@/features/chat/utils/sms-code';

import { verifySmsCodeService } from './verify-sms-code.service';

const PHONE = '+995555123456';
const conversation = { _id: new ObjectId(), messages: [], buyer: null, verificationRequested: true, dealStatus: null, status: 'open' };
const record: SmsCodeRecord = { phone: PHONE, hash: hashSmsCode('s'.repeat(32), PHONE, '123456'), attempts: 0, expiresAt: Date.now() + 300_000 };
const verify = (code: string) => verifySmsCodeService({ slug: 's', deviceId: 'd1', code });

describe('verifySmsCodeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(findOpenChatService).mockResolvedValue({ data: { listing: {}, conversation } as unknown as AgentToolContext, status: 200 });
    vi.mocked(smsCodeRepository.find).mockResolvedValue(record);
  });

  it('attaches the number to this chat on the right code, and uses the code up', async () => {
    const { data, status } = await verify('123456');

    expect(status).toBe(200);
    expect(data).toMatchObject({ chat: { verified: true } });
    expect(smsCodeRepository.delete).toHaveBeenCalledWith(conversation._id);
    expect(conversationRepository.setBuyer).toHaveBeenCalledWith(conversation._id, {
      name: '', phone: PHONE, verifiedBy: 'sms', telegramUserId: null, telegramChatId: null, verifiedAt: expect.any(Date),
    });
  });

  it('counts a wrong code, and the third wrong one uses the code up', async () => {
    expect(await verify('000000')).toEqual({ data: { error: 'WRONG_CODE' }, status: 409 });
    expect(smsCodeRepository.save).toHaveBeenCalledWith(conversation._id, { ...record, attempts: 1 });

    vi.mocked(smsCodeRepository.find).mockResolvedValue({ ...record, attempts: 2 });
    expect(await verify('000000')).toEqual({ data: { error: 'CODE_EXPIRED' }, status: 409 });
    expect(smsCodeRepository.delete).toHaveBeenCalledWith(conversation._id);
    expect(conversationRepository.setBuyer).not.toHaveBeenCalled();
  });

  it('refuses when no code is waiting (expired, used up or never sent)', async () => {
    vi.mocked(smsCodeRepository.find).mockResolvedValue(null);

    expect(await verify('123456')).toEqual({ data: { error: 'CODE_EXPIRED' }, status: 409 });
  });

  it('passes on a missing chat or closed car', async () => {
    vi.mocked(findOpenChatService).mockResolvedValue({ data: { error: 'LISTING_CLOSED' }, status: 409 });

    expect(await verify('123456')).toEqual({ data: { error: 'LISTING_CLOSED' }, status: 409 });
  });
});
