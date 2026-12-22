export type CronTickResult = { expiredDeals: number; checkInsSent: number; pausedListings: number };

export type RunCronTickServiceParams = { now: Date };
