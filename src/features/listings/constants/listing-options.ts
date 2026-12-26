export const FUEL_TYPES = ['petrol', 'diesel', 'hybrid', 'plug-in hybrid', 'electric', 'lpg', 'other'] as const;
export const GEARBOXES = ['manual', 'automatic'] as const;
export const CURRENCIES = ['USD', 'GEL', 'EUR'] as const;
export const DEAL_TYPES = ['inspection', 'offers-only'] as const;
export const VIEWING_DAYS = ['every-day', 'weekdays', 'weekends'] as const;

export const MAX_FLAWS = 30;
export const MAX_FACTS = 30;
/** Long enough for a buyer's question to become the topic of its answer. */
export const MAX_TOPIC_CHARS = 120;
export const MAX_HIGHLIGHTS = 15;
export const MAX_VIEWING_SLOTS = 3;
export const MAX_PRICE = 10_000_000;
export const MIN_CAR_YEAR = 1950;

/** Questions buyers ask about almost every car. Step 2 suggests the ones the seller hasn't answered yet. */
export const CHECKLIST_TOPICS = [
  'Service history',
  'Accidents',
  'Number of owners',
  'Reason for selling',
  'Customs cleared',
  'Test drive',
  'Tyres',
  'Spare keys',
] as const;
