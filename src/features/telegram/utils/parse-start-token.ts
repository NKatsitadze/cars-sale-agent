import { TELEGRAM_LINK_TOKEN_PATTERN } from '@/features/telegram/constants/telegram';

/** The deep-link token from a `/start <token>` message, or null for a plain `/start` or a malformed token. */
export function parseStartToken(text: string): string | null {
  const match = /^\/start(?:@\w+)?\s+(\S+)\s*$/.exec(text.trim());
  const token = match?.[1];
  return token && TELEGRAM_LINK_TOKEN_PATTERN.test(token) ? token : null;
}
