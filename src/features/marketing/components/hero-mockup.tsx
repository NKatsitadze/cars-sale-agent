import { Bot, Send } from 'lucide-react';

import { CarIllustration } from '@/features/listings/components/car-illustration';
import { Price } from '@/features/listings/components/price';
import { DEMO_CAR, DEMO_CHAT, DEMO_DEAL } from '@/features/marketing/constants/home';
import { cn } from '@/shared/lib/utils';

/** A still picture of the product, built from markup: a buyer haggling with the assistant, and the deal the seller gets. */
export const HeroMockup = () => (
  <div className="relative mx-auto w-full max-w-md pb-44" aria-hidden="true">
    <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-float">
      <div className="flex items-center gap-3 border-b border-border p-4">
        <div className="w-20 shrink-0 rounded-xl bg-linear-to-b from-brand-soft to-accent px-1.5 pt-2">
          <CarIllustration bodyType={DEMO_CAR.bodyType} color={DEMO_CAR.color} />
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-bold">{DEMO_CAR.name}</span>
          <Price amount={DEMO_CAR.price} currency={DEMO_CAR.currency} size="sm" className="text-primary" />
        </div>
        <span className="ml-auto flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
          <Bot className="size-3.5" /> AI assistant
        </span>
      </div>
      <div className="flex flex-col gap-2.5 bg-muted/60 p-4">
        {DEMO_CHAT.map((message) => (
          <p
            key={message.text}
            className={cn(
              'max-w-xs rounded-2xl px-3.5 py-2 text-sm leading-snug',
              message.from === 'buyer'
                ? 'self-end rounded-br-md bg-primary text-primary-foreground'
                : 'self-start rounded-bl-md border border-border/80 bg-card shadow-xs',
            )}
          >
            {message.text}
          </p>
        ))}
      </div>
    </div>

    <div className="absolute right-0 bottom-0 w-72 -rotate-2 rounded-2xl border border-border/80 bg-card p-4 shadow-float sm:-right-6">
      <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <span className="flex size-6 items-center justify-center rounded-full bg-info text-white">
          <Send className="size-3.5" />
        </span>
        Telegram · to the seller
      </p>
      <p className="mt-2 font-bold">{DEMO_DEAL.title}</p>
      <p className="mt-1 text-sm font-semibold text-primary">{DEMO_DEAL.price}</p>
      <p className="text-sm text-muted-foreground">{DEMO_DEAL.accepted}</p>
      <p className="text-sm text-muted-foreground">{DEMO_DEAL.phone}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm font-semibold">
        <span className="rounded-lg bg-muted py-1.5">Decline</span>
        <span className="rounded-lg bg-muted py-1.5">In progress</span>
      </div>
    </div>
  </div>
);
