/** Every 2 weeks the seller is asked "still for sale?" in Telegram. */
export const CHECK_IN_AFTER_DAYS = 14;

/** A check-in left unanswered this long pauses the link. */
export const CHECK_IN_ANSWER_DAYS = 3;

/** Cars handled per hourly run, so one run stays short. */
export const CHECK_IN_BATCH = 50;

export const DAY_MS = 86_400_000;
