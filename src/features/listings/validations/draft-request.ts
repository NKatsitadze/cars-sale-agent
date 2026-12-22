import { z } from 'zod';

import { MAX_LISTING_TEXT_LENGTH } from '@/features/listings/constants/listings';

/** The text part of a draft request (the photos are checked by readDraftPhotos). */
export const DraftRequestTextSchema = z.string().max(MAX_LISTING_TEXT_LENGTH).catch('');
