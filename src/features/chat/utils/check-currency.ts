import { type MessageParam } from '@anthropic-ai/sdk/resources/messages';

import { type AgentToolOutput } from '@/features/chat/types/chat';
import { currenciesNamed } from '@/features/chat/utils/currencies-named';
import { toBubble } from '@/features/chat/utils/to-bubble';
import { type BuyerCurrencyType } from '@/features/chat/validations/agent-tools';
import { type StoredListing } from '@/features/listings/types/listing';

const AMOUNT = /\d{3}|\d\s*[kк](?!\p{L})/iu;

/** The currencies in the buyer's latest message that names one, or none if a bare amount came after it. */
function lastNamed(messages: MessageParam[]) {
  for (const message of messages.toReversed()) {
    const bubble = toBubble(message);
    if (bubble?.role !== 'buyer') continue;
    const named = currenciesNamed(bubble.text);
    if (named.length || AMOUNT.test(bubble.text)) return named;
  }
  return [];
}

/**
 * Offers are only in the listing's currency: nothing else is counted or converted (9,500 GEL is not 9,500 USD). Two
 * checks, so the rule doesn't rest on the model: the currency it passed on, and the buyer's own words. A bare number is
 * taken in the listing's currency, which the agent then says back with the price.
 */
export function checkCurrency(said: BuyerCurrencyType, currency: StoredListing['currency'], messages: MessageParam[]): AgentToolOutput | null {
  const named = lastNamed(messages);
  const saidFits = said === 'not-said' || said === currency;
  if (saidFits && (named.length === 0 || named.includes(currency))) return null;
  return {
    result: 'wrong_currency',
    next:
      `Nothing was counted: offers for this car are only in ${currency}. Say so, and ask the buyer to write their offer in ${currency}. ` +
      "Don't convert it yourself.",
  };
}
