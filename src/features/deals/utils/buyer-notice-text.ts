import { type BuyerNotice, type StoredDeal } from '@/features/deals/types/deal';
import { formatPrice } from '@/features/listings/utils/format-price';

/** "your offer of 9,000 USD", "your deal at 9,800 USD", "your trade offer". */
function whatTheyOffered({ kind, price, currency }: Pick<StoredDeal, 'kind' | 'price' | 'currency'>): string {
  if (kind === 'trade') return 'your trade offer';
  return kind === 'offer' ? `your offer of ${formatPrice(price, currency)}` : `your deal at ${formatPrice(price, currency)}`;
}

/** The buyer's Telegram message when their deal moves on. Plain text; nothing about other buyers. */
export function buyerNoticeText(notice: BuyerNotice, deal: Pick<StoredDeal, 'kind' | 'price' | 'currency'>, carTitle: string): string {
  const offered = whatTheyOffered(deal);
  switch (notice) {
    case 'in-progress':
      return `📞 The seller of the ${carTitle} got ${offered} and will call you.`;
    case 'declined':
      return `The seller of the ${carTitle} declined ${offered}. Thanks for your interest.`;
    case 'expired':
      return `The seller of the ${carTitle} didn't answer ${offered} within 48 hours, so it expired.`;
    case 'closed':
      return `The ${carTitle} is no longer for sale, so ${offered} is closed.`;
  }
}
