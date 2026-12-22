import { z } from 'zod';

export const ListingStatusInputSchema = z.object({ status: z.enum(['active', 'paused', 'sold']) });

export type ListingStatusInputType = z.infer<typeof ListingStatusInputSchema>;
