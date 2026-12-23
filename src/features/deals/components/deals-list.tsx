import { CalendarClock, Handshake, Phone } from 'lucide-react';

import { DealTerms } from '@/features/deals/components/deal-terms';
import { DEAL_KIND_LABEL, DEAL_STATUS_LABEL } from '@/features/deals/constants/deals';
import { type Deal } from '@/features/deals/types/deal';
import { SectionCard } from '@/shared/components/display/section-card';
import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/lib/utils';

type DealsListProps = { deals: Deal[] };

const OPEN: Array<Deal['status']> = ['sent', 'in-progress'];

/** Every deal, offer and trade sent for this car, with the buyer's verified phone to call. */
export const DealsList = ({ deals }: DealsListProps) => (
  <SectionCard title="Deals and offers" icon={Handshake} hint="They arrive in Telegram too, with buttons to decline or mark in progress.">
    {deals.length === 0 ? (
      <p className="rounded-xl bg-muted/70 p-4 text-sm text-muted-foreground">No deals yet. When a buyer agrees, it shows up here and in Telegram.</p>
    ) : (
      <ul className="flex flex-col gap-3">
        {deals.map((deal) => {
          const open = OPEN.includes(deal.status);
          return (
            <li key={deal.id} className={cn('flex flex-col gap-2 rounded-xl border p-4', open ? 'border-primary/30 bg-accent' : 'border-border')}>
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold">
                  <span className="text-sm text-muted-foreground">{DEAL_KIND_LABEL[deal.kind]}</span>
                  <br />
                  <span className="text-lg font-extrabold"><DealTerms deal={deal} /></span>
                </p>
                <Badge variant={open ? 'default' : 'muted'}>{DEAL_STATUS_LABEL[deal.status]}</Badge>
              </div>
              <div className="flex flex-col gap-1 text-sm sm:flex-row sm:gap-5">
                <a className="flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline" href={`tel:${deal.buyer.phone}`}>
                  <Phone className="size-4" aria-hidden="true" /> {deal.buyer.name || 'Buyer'} · {deal.buyer.phone}
                </a>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <CalendarClock className="size-4" aria-hidden="true" />
                  {deal.viewingTime} · sent {new Date(deal.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    )}
  </SectionCard>
);
