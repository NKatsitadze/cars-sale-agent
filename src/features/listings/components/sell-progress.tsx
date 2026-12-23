'use client';

import { Check } from 'lucide-react';

import { SELL_STEPS } from '@/features/listings/constants/sell';
import { useSellStore } from '@/features/listings/hooks/useSellStore';
import { cn } from '@/shared/lib/utils';

/** Where the seller is: numbered steps with names on wide screens, "Step 2 of 4 · Car details" and a bar on phones. */
export const SellProgress = () => {
  const { step } = useSellStore();

  return (
    <nav aria-label="Progress" className="flex flex-col gap-3">
      <p className="text-sm font-semibold sm:hidden">
        Step {step + 1} of {SELL_STEPS.length} <span className="font-normal text-muted-foreground">· {SELL_STEPS[step]}</span>
      </p>
      <ol className="grid grid-cols-4 gap-2">
        {SELL_STEPS.map((label, index) => (
          <li key={label} className="flex flex-col gap-2 sm:flex-row sm:items-center" aria-current={index === step ? 'step' : undefined}>
            <span className={cn('h-1.5 rounded-full sm:hidden', index <= step ? 'bg-primary' : 'bg-border')} />
            <span
              className={cn(
                'hidden size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold sm:flex',
                index < step && 'bg-primary text-primary-foreground',
                index === step && 'bg-primary text-primary-foreground ring-4 ring-brand-soft',
                index > step && 'border border-border bg-card text-muted-foreground',
              )}
            >
              {index < step ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className={cn('hidden text-sm sm:block', index === step ? 'font-bold' : 'text-muted-foreground')}>{label}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
};
