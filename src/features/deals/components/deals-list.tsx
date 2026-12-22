import { DealTerms } from '@/features/deals/components/deal-terms';
import { DEAL_KIND_LABEL, DEAL_STATUS_LABEL } from '@/features/deals/constants/deals';
import { type Deal } from '@/features/deals/types/deal';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';

type DealsListProps = { deals: Deal[] };

/** Every deal, offer and trade sent for this car, with the buyer's verified phone to call. */
export const DealsList = ({ deals }: DealsListProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Deals and offers</CardTitle>
        <CardDescription>They arrive in Telegram too, with buttons to decline or mark in progress.</CardDescription>
      </CardHeader>
      <CardContent>
        {deals.length === 0 ? (
          <p className="text-sm text-muted-foreground">No deals yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {deals.map((deal) => (
              <li key={deal.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium">{DEAL_KIND_LABEL[deal.kind]}: <DealTerms deal={deal} /></p>
                  <Badge variant={deal.status === 'sent' ? 'default' : 'secondary'}>{DEAL_STATUS_LABEL[deal.status]}</Badge>
                </div>
                <p className="text-sm">
                  {deal.buyer.name || 'Buyer'} ·{' '}
                  <a className="text-primary underline-offset-4 hover:underline" href={`tel:${deal.buyer.phone}`}>{deal.buyer.phone}</a>
                </p>
                <p className="text-sm text-muted-foreground">
                  Viewing: {deal.viewingTime} · {new Date(deal.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};
