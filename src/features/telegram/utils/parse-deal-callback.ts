import { DEAL_CALLBACK_PREFIX } from '@/features/telegram/constants/telegram';
import { type DealCallback, type DealChoice } from '@/features/telegram/types/telegram';

/** Reads a deal button's callback data (`deal:<id>:<choice>`); anything else is null. */
export function parseDealCallback(data: string | undefined): DealCallback | null {
  const match = new RegExp(`^${DEAL_CALLBACK_PREFIX}:([A-Za-z0-9_-]{1,40}):(decline|progress|sold|fell-through)$`).exec(data ?? '');
  const dealId = match?.[1];
  const choice = match?.[2];
  if (!dealId || !isDealChoice(choice)) return null;
  return { dealId, choice };
}

function isDealChoice(value: string | undefined): value is DealChoice {
  return value === 'decline' || value === 'progress' || value === 'sold' || value === 'fell-through';
}
