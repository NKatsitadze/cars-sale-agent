'use client';

import { DEAL_STATUS_NOTE } from '@/features/chat/constants/buyer-page';
import { useChatStore } from '@/features/chat/hooks/useChatStore';

/** Where the buyer's deal stands: sent, in progress, declined, expired… Nothing before a deal is sent. */
export const DealStatusNote = () => {
  const { dealStatus } = useChatStore();
  if (!dealStatus) return null;

  return <p className="border-t border-border bg-muted/50 p-4 text-sm" role="status">{DEAL_STATUS_NOTE[dealStatus]}</p>;
};
