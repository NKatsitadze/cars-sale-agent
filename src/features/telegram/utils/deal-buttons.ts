import { DEAL_CALLBACK_PREFIX } from '@/features/telegram/constants/telegram';
import { type DealChoice, type DealStage } from '@/features/telegram/types/telegram';
import { type TelegramReplyMarkup } from '@/shared/types/telegram';

const BUTTONS: Record<DealStage, Array<{ label: string; choice: DealChoice }>> = {
  new: [{ label: '❌ Decline', choice: 'decline' }, { label: '📞 In progress', choice: 'progress' }],
  'in-progress': [{ label: '✅ Sold to this buyer', choice: 'sold' }, { label: "↩️ Didn't work out", choice: 'fell-through' }],
};

/** A deal message's buttons: Decline / In progress for a new deal, then Sold / Didn't work out once it's in progress. */
export function dealButtons(dealId: string, stage: DealStage): TelegramReplyMarkup {
  const row = BUTTONS[stage].map(({ label, choice }) => ({ text: label, callback_data: `${DEAL_CALLBACK_PREFIX}:${dealId}:${choice}` }));
  return { inline_keyboard: [row] };
}
