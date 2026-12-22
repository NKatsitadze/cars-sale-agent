import { type AuthErrorCode } from '@/features/auth/types/auth';

export const ACCESS_TOKEN_COOKIE = 'accessToken';

/** Idle timeout: the Redis session expires after this long without a request (sliding). */
export const SESSION_IDLE_TTL_SECONDS = 60 * 60 * 24 * 7;

/** Absolute timeout: the JWT and cookie expire this long after sign-in, whatever the activity. */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  LINK_NOT_CONFIRMED: "We couldn't confirm your sign-in in Telegram. Please try again.",
  RATE_LIMITED: 'Too many attempts. Please wait a few minutes and try again.',
  UNKNOWN: 'Something went wrong. Please try again.',
};

/** How often the sign-in page checks whether the seller pressed Start in Telegram. */
export const TELEGRAM_SIGN_IN_POLL_MS = 2_000;
