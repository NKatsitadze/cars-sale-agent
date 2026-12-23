/** How a car's status reads to its seller, and the badge colour: green for sale, amber paused, grey sold. */
export const LISTING_STATUS_LABEL = { active: 'For sale', paused: 'Paused', sold: 'Sold' } as const;

export const LISTING_STATUS_BADGE = { active: 'success', paused: 'warning', sold: 'muted' } as const;

/** Query flag the sell flow adds after publishing, so the car's page can say "Your car is live". */
export const JUST_PUBLISHED_PARAM = 'published';
