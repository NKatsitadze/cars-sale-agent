'use client';

import { CircleCheck, CircleSlash } from 'lucide-react';

import { DEAL_STATUS_NOTE, DEAL_STATUS_TONE } from '@/features/chat/constants/buyer-page';
import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { cn } from '@/shared/lib/utils';

/** Where the buyer's deal stands: sent, in progress, declined, expired… Nothing before a deal is sent. */
export const DealStatusNote = () => {
  const { dealStatus } = useChatStore();
  if (!dealStatus) return null;
  const good = DEAL_STATUS_TONE[dealStatus] === 'success';
  const Icon = good ? CircleCheck : CircleSlash;

  return (
    <p
      className={cn(
        'flex items-start gap-2.5 border-t p-4 text-sm font-medium',
        good ? 'border-primary/20 bg-accent text-accent-foreground' : 'border-border bg-muted text-muted-foreground',
      )}
      role="status"
    >
      <Icon className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
      {DEAL_STATUS_NOTE[dealStatus]}
    </p>
  );
};
