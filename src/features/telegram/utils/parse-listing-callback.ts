import { LISTING_CALLBACK_PREFIX } from '@/features/telegram/constants/telegram';
import { type ListingCallback, type ListingChoice } from '@/features/telegram/types/telegram';

const CHOICES: ListingChoice[] = ['keep', 'pause', 'sold', 'resume'];

/** Reads a car button's callback data (`listing:<24-hex id>:<choice>`); anything else is null. */
export function parseListingCallback(data: string | undefined): ListingCallback | null {
  const match = new RegExp(`^${LISTING_CALLBACK_PREFIX}:([a-f0-9]{24}):([a-z]+)$`).exec(data ?? '');
  const listingId = match?.[1];
  const choice = CHOICES.find((candidate) => candidate === match?.[2]);
  return listingId && choice ? { listingId, choice } : null;
}
