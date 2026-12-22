import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/service/get-chat.service', () => ({ getChatService: vi.fn() }));
vi.mock('@/features/chat/service/send-chat-message.service', () => ({ sendChatMessageService: vi.fn() }));
vi.mock('@/features/chat/utils/device-cookie', () => ({ readDeviceId: vi.fn(async () => 'd1'), ensureDeviceId: vi.fn(async () => 'd1') }));

import { getChatService } from '@/features/chat/service/get-chat.service';
import { sendChatMessageService } from '@/features/chat/service/send-chat-message.service';

import { GET, POST } from './route';

const SLUG = 'abc23defgh';
const context = (slug = SLUG) => ({ params: Promise.resolve({ slug }) });
const post = (body: unknown, slug = SLUG) =>
  POST(new Request(`http://localhost/api/chat/${slug}`, { method: 'POST', body: JSON.stringify(body), headers: { 'x-forwarded-for': '1.2.3.4' } }), context(slug));
const chat = { chat: { messages: [], verified: false, verificationRequested: false, dealStatus: null, ended: false } };

describe('/api/chat/[slug]', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(getChatService).mockResolvedValue({ data: chat, status: 200 });
    vi.mocked(sendChatMessageService).mockResolvedValue({ data: chat, status: 200 });
  });

  it("GET returns this device's chat", async () => {
    const response = await GET(new Request(`http://localhost/api/chat/${SLUG}`), context());

    expect(response.status).toBe(200);
    expect(getChatService).toHaveBeenCalledWith({ slug: SLUG, deviceId: 'd1' });
  });

  it('POST sends the trimmed message with the device and network address', async () => {
    const response = await post({ message: '  Is it automatic?  ' });

    expect(response.status).toBe(200);
    expect(sendChatMessageService).toHaveBeenCalledWith({ slug: SLUG, deviceId: 'd1', ip: '1.2.3.4', text: 'Is it automatic?' });
  });

  it.each([
    { name: 'an empty message', body: { message: '   ' } },
    { name: 'a message over 500 characters', body: { message: 'a'.repeat(501) } },
    { name: 'no message', body: {} },
  ])('POST refuses $name without calling the model', async ({ body }) => {
    expect((await post(body)).status).toBe(400);
    expect(sendChatMessageService).not.toHaveBeenCalled();
  });

  it('refuses a malformed slug', async () => {
    expect((await post({ message: 'Hi' }, 'not-a-slug')).status).toBe(400);
    expect((await GET(new Request('http://localhost/api/chat/x'), context('../etc'))).status).toBe(400);
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(sendChatMessageService).mockRejectedValue(new Error('anthropic down'));

    expect((await post({ message: 'Hi' })).status).toBe(500);
  });
});
