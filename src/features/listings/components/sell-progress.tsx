'use client';

import { SELL_STEPS } from '@/features/listings/constants/sell';
import { useSellStore } from '@/features/listings/hooks/useSellStore';
import { cn } from '@/shared/lib/utils';

/** "Step 2 of 4" with the step names, so the seller knows how much is left. */
export const SellProgress = () => {
  const { step } = useSellStore();

  return (
    <nav aria-label="Progress" className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Step {step + 1} of {SELL_STEPS.length}
      </p>
      <ol className="grid grid-cols-4 gap-2">
        {SELL_STEPS.map((label, index) => (
          <li key={label} className="flex flex-col gap-2" aria-current={index === step ? 'step' : undefined}>
            <span className={cn('h-1 rounded-full', index <= step ? 'bg-primary' : 'bg-muted')} />
            <span className={cn('hidden text-xs sm:block', index === step ? 'font-semibold' : 'text-muted-foreground')}>{label}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
};
