'use client';

import { ArrowLeft, BadgeCheck, Bot } from 'lucide-react';

import { ChatComposer } from '@/features/chat/components/chat-composer';
import { ChatMessages } from '@/features/chat/components/chat-messages';
import { DealStatusNote } from '@/features/chat/components/deal-status-note';
import { VerifyPhone } from '@/features/chat/components/verify-phone';
import { AI_DISCLOSURE, CHAT_TITLE } from '@/features/chat/constants/buyer-page';
import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

type BuyerChatProps = {
  /** Phones: the panel fills a sheet and shows a back arrow to return to the car. */
  onBack?: () => void;
  className?: string;
};

/** The chat panel: who you're talking to, the messages, the phone check when an offer needs it, and the message box. */
export const BuyerChat = ({ onBack, className }: BuyerChatProps) => {
  const { verified, verificationRequested } = useChatStore();

  return (
    <section aria-label="Chat about this car" className={cn('flex flex-col overflow-hidden bg-card', className)}>
      <header className="flex items-start gap-3 border-b border-border p-4">
        {onBack && (
          <Button type="button" variant="ghost" size="icon-sm" onClick={onBack} aria-label="Back to the car" className="-ml-1">
            <ArrowLeft className="size-5" />
          </Button>
        )}
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-accent-foreground">
          <Bot className="size-5" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="font-bold">{CHAT_TITLE}</h2>
          <p className="text-xs leading-snug text-muted-foreground">{AI_DISCLOSURE}</p>
          {verified && (
            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-primary">
              <BadgeCheck className="size-4" aria-hidden="true" /> Phone verified
            </p>
          )}
        </div>
      </header>
      <ChatMessages />
      <DealStatusNote />
      {verificationRequested && !verified && <VerifyPhone />}
      <ChatComposer />
    </section>
  );
};
