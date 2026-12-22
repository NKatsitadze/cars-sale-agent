import { isHttpError } from '@/shared/lib/http';

const MESSAGES: Record<string, string> = {
  RATE_LIMITED: 'Too many messages for now. Please wait a little and try again.',
  CHAT_LIMIT: 'This chat has reached its message limit.',
  CHAT_ENDED: 'This chat has ended.',
  LISTING_CLOSED: 'This car is no longer taking offers.',
  BUSY: 'Still answering your last message.',
  LINK_NOT_CONFIRMED: "Your phone wasn't verified. Please try again.",
  NO_CHAT: 'Send a message first, then verify your phone.',
};

/** A short, buyer-friendly line for a failed chat request. */
export function toChatErrorMessage(error: unknown): string {
  const code = isHttpError(error) ? error.code : undefined;
  return (code && MESSAGES[code]) || 'Something went wrong. Please try again.';
}
