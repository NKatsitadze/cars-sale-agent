'use client';

import { useState } from 'react';

import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { SubmitButton } from '@/shared/components/form/submit-button';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

type EditListingBarProps = { unsaved: boolean; pending: boolean; onLeave: () => void };

/** Cancel and Save, always in reach at the bottom of the long edit page. Cancel asks first when something was changed. */
export const EditListingBar = ({ unsaved, pending, onLeave }: EditListingBarProps) => {
  const [confirming, setConfirming] = useState(false);

  return (
    <div
      className={cn(
        'pb-safe sticky bottom-0 z-20 -mx-4 flex items-center justify-between gap-3',
        'border-t border-border bg-background/95 px-4 pt-3 backdrop-blur-md sm:-mx-6 sm:px-6',
      )}
    >
      <Button type="button" variant="ghost" size="lg" disabled={pending} onClick={() => (unsaved ? setConfirming(true) : onLeave())}>
        Cancel
      </Button>
      <SubmitButton pending={pending} pendingLabel="Saving…" className="h-12 px-6 text-base">
        Save changes
      </SubmitButton>
      <ConfirmDialog
        open={confirming}
        title="Leave without saving?"
        description="Your changes to this car will be lost. Buyers keep seeing it as it is now."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        pending={false}
        onConfirm={onLeave}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
};
