import { type Deal, type StoredDeal } from '@/features/deals/types/deal';

/** Seller-facing deal for the dashboard: string id, ISO date, no internal ids. */
export function toDeal({ _id, kind, price, currency, trade, viewingTime, status, buyer, createdAt }: StoredDeal): Deal {
  return { id: _id.toString(), kind, price, currency, trade, viewingTime, status, buyer, createdAt: createdAt.toISOString() };
}
