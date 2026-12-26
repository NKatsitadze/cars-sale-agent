import { type AgentToolOutput } from '@/features/chat/types/chat';
import { mentionsMoney } from '@/features/chat/utils/mentions-money';

/** The seller reads the viewing time as written, so it may hold only a day and time, never an offer. */
export function checkViewingTime(viewingTime: string): AgentToolOutput | null {
  if (!mentionsMoney(viewingTime)) return null;
  const next = 'Nothing was sent: viewing_time holds only the day and time. Call again without the amount; prices go through make_offer.';
  return { result: 'only_a_time', next };
}
