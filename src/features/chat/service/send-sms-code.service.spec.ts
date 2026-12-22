import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const envValues = vi.hoisted(() => ({ NODE_ENV: 'production', JWT_SECRET: 's'.repeat(32) }));
vi.mock('@/shared/lib/env', () => ({ env: { get: () => envValues } }));
vi.mock('@/shared/lib/sms', () => ({ sms: { isConfigured: vi.fn(), send: vi.fn() } }));
vi.mock('@/shared/lib/sentry', () => ({ sendServerErrorToSentry: vi.fn() }));
vi.mock('@/features/chat/repository/sms-code', () => ({ smsCodeRepository: { isOverLimit: vi.fn(), save: vi.fn(), delete: vi.fn() } }));
vi.mock('@/features/chat/service/find-open-chat.service', () => ({ findOpenChatService: vi.fn() }));

import { smsCodeRepository } from '@/features/chat/repository/sms-code';
import { findOpenChatService } from '@/features/chat/service/find-open-chat.service';
import { type AgentToolContext } from '@/features/chat/types/chat';
import { matchesSmsCode } from '@/features/chat/utils/sms-code';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { sms } from '@/shared/lib/sms';

import { sendSmsCodeService } from './send-sms-code.service';

const conversation = { _id: new ObjectId(), deviceId: 'd1', buyer: null };
const send = (phone = '555 12 34 56') => sendSmsCodeService({ slug: 's', deviceId: 'd1', ip: '1.2.3.4', phone });
const sentCode = () => /code: (\d{6})/.exec(String(vi.mocked(sms.send).mock.lastCall?.[1]))?.[1] ?? '';

describe('sendSmsCodeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    envValues.NODE_ENV = 'production';
    vi.mocked(sms.isConfigured).mockReturnValue(true);
    vi.mocked(sms.send).mockResolvedValue('m-1');
    vi.mocked(smsCodeRepository.isOverLimit).mockResolvedValue(false);
    vi.mocked(findOpenChatService).mockResolvedValue({ data: { listing: {}, conversation } as AgentToolContext, status: 200 });
  });

  it('sends a 6-digit code to the Georgian number and stores only its hash, for 5 minutes', async () => {
    expect(await send()).toEqual({ data: { phone: '+995555123456', expiresInSeconds: 300 }, status: 200 });

    expect(sms.send).toHaveBeenCalledWith('+995555123456', expect.stringMatching(/^Car Sales Agent code: \d{6}\. It expires in 5 minutes/));
    const [id, record] = vi.mocked(smsCodeRepository.save).mock.lastCall ?? [];
    expect(id).toBe(conversation._id);
    expect(JSON.stringify(record)).not.toContain(sentCode());
    expect(matchesSmsCode('s'.repeat(32), '+995555123456', sentCode(), record?.hash ?? '')).toBe(true);
    expect(smsCodeRepository.isOverLimit).toHaveBeenCalledWith('+995555123456', 'd1', '1.2.3.4');
  });

  it.each([
    { name: 'a non-Georgian number', setup: () => undefined, phone: '+44 7911 123456', error: 'INVALID_PHONE', status: 400 },
    { name: 'a buyer over a limit', setup: () => vi.mocked(smsCodeRepository.isOverLimit).mockResolvedValue(true), phone: '555123456', error: 'RATE_LIMITED', status: 429 },
    { name: 'production without an API key', setup: () => vi.mocked(sms.isConfigured).mockReturnValue(false), phone: '555123456', error: 'SMS_UNAVAILABLE', status: 503 },
  ])('sends nothing for $name', async ({ setup, phone, error, status }) => {
    setup();

    expect(await send(phone)).toEqual({ data: { error }, status });
    expect(sms.send).not.toHaveBeenCalled();
  });

  it('sends nothing to an already verified chat or without a chat', async () => {
    vi.mocked(findOpenChatService).mockResolvedValueOnce({ data: { listing: {}, conversation: { ...conversation, buyer: {} } } as AgentToolContext, status: 200 });
    expect((await send()).data).toEqual({ error: 'ALREADY_VERIFIED' });
    vi.mocked(findOpenChatService).mockResolvedValueOnce({ data: { error: 'NO_CHAT' }, status: 409 });
    expect((await send()).data).toEqual({ error: 'NO_CHAT' });
    expect(sms.send).not.toHaveBeenCalled();
  });

  it('removes the code and reports when sender.ge refuses the send', async () => {
    const error = new Error('SMS send failed: 402 overdraft');
    vi.mocked(sms.send).mockRejectedValue(error);

    expect(await send()).toEqual({ data: { error: 'SMS_FAILED' }, status: 502 });
    expect(smsCodeRepository.delete).toHaveBeenCalledWith(conversation._id);
    expect(sendServerErrorToSentry).toHaveBeenCalledWith(error, { source: 'send-sms-code' });
  });

  it('logs the code instead of sending it in development without a key', async () => {
    envValues.NODE_ENV = 'development';
    vi.mocked(sms.isConfigured).mockReturnValue(false);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect((await send()).status).toBe(200);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/^\[dev SMS, not sent\] to \+995555123456: Car Sales Agent code: \d{6}/));
    expect(sms.send).not.toHaveBeenCalled();
  });
});
