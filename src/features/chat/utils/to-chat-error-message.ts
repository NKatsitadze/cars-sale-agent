import { isHttpError } from '@/shared/lib/http';

const MESSAGES: Record<string, string> = {
  RATE_LIMITED: 'Too many messages for now. Please wait a little and try again.',
  CHAT_LIMIT: 'This chat has reached its message limit.',
  CHAT_ENDED: 'This chat has ended.',
  LISTING_CLOSED: 'This car is no longer taking offers.',
  BUSY: 'Still answering your last message.',
  LINK_NOT_CONFIRMED: "Your phone wasn't verified. Please try again.",
  NO_CHAT: 'Send a message first, then verify your phone.',
  INVALID_PHONE: 'Enter a Georgian mobile number, like 555 12 34 56.',
  WRONG_CODE: "That code isn't right. Please check it and try again.",
  CODE_EXPIRED: 'That code expired or was used up. Send a new one.',
  SMS_FAILED: "We couldn't send the SMS. Please try again, or use Telegram.",
  SMS_UNAVAILABLE: 'SMS codes are not available right now. Please use Telegram.',
  ALREADY_VERIFIED: 'Your phone is already verified.',
};

/** A short, buyer-friendly line for a failed chat request. */
export function toChatErrorMessage(error: unknown): string {
  const code = isHttpError(error) ? error.code : undefined;
  return (code && MESSAGES[code]) || 'Something went wrong. Please try again.';
}
