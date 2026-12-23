import { type Deal } from '@/features/deals/types/deal';
import { formatPrice } from '@/features/listings/utils/format-price';

type DealTermsProps = { deal: Deal };

/** The amount with even-width digits; a trade's item in plain text, with any cash after it. */
export const DealTerms = ({ deal }: DealTermsProps) => {
  if (!deal.trade) return <span className="tabular-nums">{formatPrice(deal.price, deal.currency)}</span>;
  const { item, cashFromBuyer, cashFromSeller } = deal.trade;
  return (
    <>
      {item}
      {cashFromBuyer > 0 && <span className="tabular-nums"> + {formatPrice(cashFromBuyer, deal.currency)}</span>}
      {cashFromSeller > 0 && <span className="text-sm font-medium text-muted-foreground"> (asks you to add {formatPrice(cashFromSeller, deal.currency)})</span>}
    </>
  );
};
