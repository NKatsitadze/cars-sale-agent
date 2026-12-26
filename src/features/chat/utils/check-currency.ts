import { type AgentToolOutput } from '@/features/chat/types/chat';
import { type BuyerCurrencyType } from '@/features/chat/validations/agent-tools';

/**
 * An amount in another currency is never counted as if it were the listing's (9,500 GEL is not 9,500 USD). A bare number
 * is taken in the listing's currency, which the agent then says back with the price.
 */
export function checkCurrency(said: BuyerCurrencyType, currency: string): AgentToolOutput | null {
  if (said === 'not-said' || said === currency) return null;
  return {
    result: 'wrong_currency',
    next: `Nothing was counted: amounts for this car are in ${currency}. Ask the buyer for the amount in ${currency}. Don't convert it yourself.`,
  };
}
