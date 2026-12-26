/** How a car's status reads to its seller, and the badge colour: green for sale, amber paused, grey sold. */
export const LISTING_STATUS_LABEL = { active: 'For sale', paused: 'Paused', sold: 'Sold' } as const;

export const LISTING_STATUS_BADGE = { active: 'success', paused: 'warning', sold: 'muted' } as const;

/** Query flag the sell flow adds after publishing, so the car's page can say "Your car is live". */
export const JUST_PUBLISHED_PARAM = 'published';

/** Query flag the edit page adds after saving; `reprint` when the edit changed something that is on the printed sign. */
export const SAVED_PARAM = 'saved';
export const SAVED_VALUES = { saved: 'yes', reprint: 'reprint' } as const;

/** What the car's page confirms at the top, right after publishing or saving. */
export const LISTING_BANNERS = {
  published: { title: 'Your car is live', text: 'Share the link below. Serious deals will arrive in your Telegram chat with our bot.' },
  saved: { title: 'Changes saved', text: 'Buyers see them now, at the same link.' },
  reprint: { title: 'Changes saved', text: 'Buyers see them now, at the same link. If you printed a sign, it is out of date: print a new one below.' },
} as const;
