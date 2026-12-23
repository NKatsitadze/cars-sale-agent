'use client';

import { ReviewBuyerView } from '@/features/listings/components/review-buyer-view';
import { ReviewPrivate } from '@/features/listings/components/review-private';

/** Step 4: one last look before the car goes live. */
export const StepReview = () => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-col gap-1">
      <h2 className="text-xl font-bold">Check and publish</h2>
      <p className="text-muted-foreground">This is what buyers will see, and everything the agent knows about your car.</p>
    </div>
    <ReviewBuyerView />
    <ReviewPrivate />
  </div>
);
