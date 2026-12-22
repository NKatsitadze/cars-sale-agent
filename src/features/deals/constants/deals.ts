/** A deal the seller hasn't answered expires after this long, and the buyer is told. */
export const DEAL_EXPIRY_HOURS = 48;

/** How each deal status reads on the seller's dashboard. */
export const DEAL_STATUS_LABEL = {
  sent: 'Waiting for you',
  'in-progress': 'In progress',
  declined: 'Declined',
  expired: 'Expired',
  sold: 'Sold',
  'fell-through': "Didn't work out",
  closed: 'Closed',
} as const;

export const DEAL_KIND_LABEL = { deal: 'Deal', offer: 'Offer', trade: 'Trade offer' } as const;
