import { LISTING_CALLBACK_PREFIX } from '@/features/telegram/constants/telegram';
import { type ListingButtonsStage, type ListingChoice } from '@/features/telegram/types/telegram';
import { type TelegramReplyMarkup } from '@/shared/types/telegram';

const BUTTONS: Record<ListingButtonsStage, Array<{ label: string; choice: ListingChoice }>> = {
  'check-in': [
    { label: '✅ Still for sale', choice: 'keep' },
    { label: '⏸ Pause', choice: 'pause' },
    { label: '🏁 Sold', choice: 'sold' },
  ],
  paused: [{ label: '▶️ Resume', choice: 'resume' }],
};

/** A car's buttons in the seller's chat: the 2-weekly "still for sale?" check-in, or Resume for a paused link. */
export function listingButtons(listingId: string, stage: ListingButtonsStage): TelegramReplyMarkup {
  const row = BUTTONS[stage].map(({ label, choice }) => ({ text: label, callback_data: `${LISTING_CALLBACK_PREFIX}:${listingId}:${choice}` }));
  return { inline_keyboard: [row] };
}
