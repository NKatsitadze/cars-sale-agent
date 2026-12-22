import { timingSafeEqual } from 'crypto';

/** Compares the webhook secret header in constant time. Without a configured secret, nothing is accepted. */
export function isValidWebhookSecret(received: string | null, expected: string | undefined): boolean {
  if (!received || !expected) return false;
  const receivedBytes = Buffer.from(received);
  const expectedBytes = Buffer.from(expected);
  return receivedBytes.length === expectedBytes.length && timingSafeEqual(receivedBytes, expectedBytes);
}
