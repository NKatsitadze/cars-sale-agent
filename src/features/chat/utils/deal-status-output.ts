import { type AgentToolOutput } from '@/features/chat/types/chat';
import { type DealStatus } from '@/features/deals/types/deal';

const NEXT: Record<DealStatus, string> = {
  sent: 'This buyer\'s deal was already sent to the seller, who will call them.',
  'in-progress': 'The seller has this buyer\'s deal and will call them.',
  declined: 'The seller declined this buyer\'s deal. The negotiation is closed; the buyer can still ask questions.',
  expired: 'The seller didn\'t answer this buyer\'s deal within 48 hours, so it expired. The negotiation is closed.',
  sold: 'The seller sold the car to this buyer.',
  'fell-through': 'The seller marked this buyer\'s deal as not going ahead. The negotiation is closed.',
  closed: 'The car is no longer for sale.',
};

/** What the agent is told when a buyer whose deal was already sent tries to negotiate or send another one. */
export function dealStatusOutput(status: DealStatus): AgentToolOutput {
  return { result: `deal_${status.replace('-', '_')}`, next: NEXT[status] };
}
