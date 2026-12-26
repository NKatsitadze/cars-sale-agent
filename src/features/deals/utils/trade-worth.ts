import { type TradeOffer } from '@/features/deals/types/deal';

/** What a trade comes to for the seller: the buyer's own value for the item, plus their cash, minus cash they want back. */
export function tradeWorth({ itemValue = 0, cashFromBuyer, cashFromSeller }: TradeOffer): number {
  return itemValue + cashFromBuyer - cashFromSeller;
}
