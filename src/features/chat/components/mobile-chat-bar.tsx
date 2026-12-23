'use client';

import { MessageCircle } from 'lucide-react';
import { useState } from 'react';

import { BuyerChat } from '@/features/chat/components/buyer-chat';
import { AI_DISCLOSURE, CHAT_OPEN_LABEL, CHAT_TITLE } from '@/features/chat/constants/buyer-page';
import { Price } from '@/features/listings/components/price';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/shared/components/ui/sheet';
import { cn } from '@/shared/lib/utils';

type MobileChatBarProps = { carName: string; askingPrice: number; currency: string };

/** Phones: the car comes first; this bar stays at the bottom and opens the chat full screen. Hidden on large screens. */
export const MobileChatBar = ({ carName, askingPrice, currency }: MobileChatBarProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 pt-3 shadow-float backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-xs text-muted-foreground">{carName}</span>
            <Price amount={askingPrice} currency={currency} size="sm" />
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={cn(
              'flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm',
              'transition-colors hover:bg-accent-foreground',
              'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none',
            )}
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            Ask or make an offer
          </button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" showCloseButton={false} className="h-dvh gap-0 border-t-0 p-0 lg:hidden">
          <SheetTitle className="sr-only">{CHAT_TITLE}</SheetTitle>
          <SheetDescription className="sr-only">{`${CHAT_OPEN_LABEL}. ${AI_DISCLOSURE}`}</SheetDescription>
          <BuyerChat onBack={() => setOpen(false)} className="h-full" />
        </SheetContent>
      </Sheet>
    </>
  );
};
