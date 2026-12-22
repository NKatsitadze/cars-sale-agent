import 'server-only';

import { SENDER_GE_INFORMATIONAL, SENDER_GE_SEND_URL, SMS_TIMEOUT_MS } from '@/shared/constants/sms';
import { env } from '@/shared/lib/env';
import { globalSingleton } from '@/shared/utils/global-singleton';

type SenderGeReply = { data?: Array<{ messageId?: string }>; message?: string };

/** sender.ge SMS client, for Georgian mobile numbers only. The API key stays in the request body, never in a URL. */
class SmsClient {
  isConfigured(): boolean {
    return Boolean(env.get().SENDER_GE_API_KEY);
  }

  /** Sends `text` to a +995 mobile number and returns sender.ge's message id. Errors throw with sender.ge's message. */
  async send(phone: string, text: string): Promise<string> {
    const { SENDER_GE_API_KEY } = env.get();
    if (!SENDER_GE_API_KEY) throw new Error('SENDER_GE_API_KEY is not set');
    const destination = /^\+995(5\d{8})$/.exec(phone)?.[1];
    if (!destination) throw new Error('SMS goes to +995 mobile numbers only');

    const response = await fetch(SENDER_GE_SEND_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ apikey: SENDER_GE_API_KEY, smsno: SENDER_GE_INFORMATIONAL, destination, content: text }),
      signal: AbortSignal.timeout(SMS_TIMEOUT_MS),
    });
    const reply = (await response.json().catch(() => ({}))) as SenderGeReply;
    const messageId = reply.data?.[0]?.messageId;
    if (!response.ok || !messageId) throw new Error(`SMS send failed: ${response.status} ${reply.message ?? ''}`.trim());
    return messageId;
  }
}

export const sms = globalSingleton('sms', () => new SmsClient());

export { SmsClient };
