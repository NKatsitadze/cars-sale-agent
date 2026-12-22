/** The model that reads a seller's listing text and photos into a draft (approved in docs/PLAN.md). */
export const LISTING_DRAFT_MODEL = 'claude-haiku-5-5';
export const LISTING_DRAFT_MAX_TOKENS = 4_000;

export const MAX_DRAFT_PHOTOS = 10;
/** Photos are downscaled in the browser first; these limits keep one request under Vercel's 4.5 MB body limit. */
export const MAX_DRAFT_PHOTO_BYTES = 800_000;
export const MAX_DRAFT_TOTAL_BYTES = 4_000_000;
export const DRAFT_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_LISTING_TEXT_LENGTH = 5_000;

/** Drafts one seller may request per window (each one is a paid model call). */
export const DRAFTS_PER_WINDOW = 10;
export const DRAFT_WINDOW_SECONDS = 3_600;

/** AI listing reads for the whole app per day: a hard ceiling on what free seller sign-ups can spend. */
export const DRAFTS_DAILY_CAP = 300;
