import { type AgentToolOutput } from '@/features/chat/types/chat';
import { type SubmitTradeInputType } from '@/features/chat/validations/agent-tools';
import { type StoredListing } from '@/features/listings/types/listing';

const MIN_ITEM_CHARS = 10;

/**
 * The hard trade rules, decided in code before any model looks at the offer. Returns what the agent should say when
 * a rule stops the trade, or null when the offer may go on to the trade check.
 */
export function checkTrade(listing: Pick<StoredListing, 'trades' | 'askingPrice'>, input: SubmitTradeInputType): AgentToolOutput | null {
  if (!listing.trades.allowed) return { result: 'trades_not_accepted', next: "The seller doesn't take trades. Invite a cash offer." };
  if (input.item.length < MIN_ITEM_CHARS) {
    return { result: 'needs_details', next: 'Ask what exactly the item is (for a car: make, model, year, mileage, condition).' };
  }
  if (input.cash_from_buyer > 0 && input.cash_from_seller > 0) {
    return { result: 'needs_details', next: 'Cash goes one way only: ask whether the buyer adds cash or asks the seller to.' };
  }
  if (input.cash_from_buyer > listing.askingPrice) {
    return { result: 'scam_pattern', next: "More cash than the car's price plus an item is an overpayment-scam pattern. Don't pass it on." };
  }
  if (input.cash_from_seller >= listing.askingPrice) {
    return { result: 'not_worth_sending', next: "The seller won't add more than the car is worth. Say so politely; a cash offer is welcome." };
  }
  return null;
}
