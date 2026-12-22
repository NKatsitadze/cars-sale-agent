'use client';

import { BadgeCheck } from 'lucide-react';

import { ChatComposer } from '@/features/chat/components/chat-composer';
import { ChatMessages } from '@/features/chat/components/chat-messages';
import { DealStatusNote } from '@/features/chat/components/deal-status-note';
import { VerifyPhone } from '@/features/chat/components/verify-phone';
import { AI_DISCLOSURE } from '@/features/chat/constants/buyer-page';
import { useLoadChat } from '@/features/chat/hooks/use-load-chat';
import { useChatStore } from '@/features/chat/hooks/useChatStore';

type BuyerChatProps = { slug: string; carName: string; closed: boolean; smsEnabled: boolean };

/** The chat panel: messages, the phone check when an offer needs it, and the message box. */
export const BuyerChat = ({ slug, carName, closed, smsEnabled }: BuyerChatProps) => {
  useLoadChat({ slug, carName, closed, smsEnabled });
  const { verified, verificationRequested } = useChatStore();

  return (
    <section
      aria-label="Chat about this car"
      className="flex h-140 flex-col overflow-hidden rounded-xl border border-border bg-card lg:sticky lg:top-6 lg:h-168"
    >
      <header className="flex flex-col gap-1 border-b border-border p-4">
        <h2 className="font-semibold">Ask about this car</h2>
        <p className="text-xs text-muted-foreground">{AI_DISCLOSURE}</p>
        {verified && (
          <p className="flex items-center gap-1 text-xs font-medium text-primary"><BadgeCheck className="size-4" /> Phone verified</p>
        )}
      </header>
      <ChatMessages />
      <DealStatusNote />
      {verificationRequested && !verified && <VerifyPhone />}
      <ChatComposer />
    </section>
  );
};
