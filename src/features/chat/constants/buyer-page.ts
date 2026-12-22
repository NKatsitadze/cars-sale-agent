export const STATUS_NOTICE = {
  sold: 'This car has been sold.',
  paused: 'The seller has paused this listing for now.',
} as const;

export const DEAL_TYPE_LABEL = {
  inspection: 'Price agreed here is subject to viewing',
  'offers-only': 'The seller reviews offers',
} as const;

export const DAY_LABEL = { 'every-day': 'Every day', weekdays: 'Weekdays', weekends: 'Weekends' } as const;

export const AI_DISCLOSURE = "You're chatting with an AI assistant, not the seller. It only knows what the seller wrote.";

export const SAFETY_NOTES = [
  "The details come from the seller. We don't check them, so look at the car before you pay.",
  'Never pay in advance or share card details. No payment is needed before the viewing.',
] as const;

/** What the chat panel says about the buyer's deal, by its status. */
export const DEAL_STATUS_NOTE = {
  sent: "Sent to the seller. They'll call you on your verified number, usually within 48 hours.",
  'in-progress': 'The seller has your deal and will call you.',
  declined: 'The seller declined this deal.',
  expired: "The seller didn't answer within 48 hours, so this deal expired.",
  sold: 'Deal done. Enjoy the car!',
  'fell-through': 'The seller marked this deal as not going ahead.',
  closed: 'This car is no longer available.',
} as const;
