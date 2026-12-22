/** Plain-language messages for the error codes the listing endpoints return. */
export const LISTING_ERROR_MESSAGES: Record<string, string> = {
  EMPTY_LISTING: 'Paste your listing text or add at least one photo.',
  TOO_MANY_PHOTOS: 'Add at most 10 photos.',
  PHOTO_TOO_LARGE: 'Those photos are too large. Try fewer photos.',
  UNSUPPORTED_PHOTO: 'Use JPEG, PNG or WebP photos.',
  RATE_LIMITED: 'You read several listings in a short time. Please try again in an hour, or fill in the details by hand.',
  DRAFT_FAILED: "We couldn't read that listing. Try again, or fill in the details by hand.",
  VALIDATION_ERROR: 'Some details are missing or invalid. Go back and check the highlighted fields.',
};
