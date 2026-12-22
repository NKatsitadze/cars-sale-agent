import { LISTING_ERROR_MESSAGES } from '@/features/listings/constants/listing-errors';
import { getErrorMessage } from '@/shared/utils/error-message';

/** A friendly message for a failed listing request, or null when the page is already redirecting (sign-in). */
export function toListingErrorMessage(error: unknown, fallback: string): string | null {
  const message = getErrorMessage(error, fallback);
  if (message === null) return null;
  return LISTING_ERROR_MESSAGES[message] ?? fallback;
}
