import { cva, type VariantProps } from 'class-variance-authority';

import { formatPrice } from '@/features/listings/utils/format-price';
import { cn } from '@/shared/lib/utils';

const priceVariants = cva('font-extrabold tracking-tight tabular-nums text-foreground', {
  variants: {
    size: {
      sm: 'text-base',
      md: 'text-xl',
      lg: 'text-3xl sm:text-4xl',
      xl: 'text-5xl sm:text-6xl',
    },
  },
  defaultVariants: { size: 'md' },
});

type PriceProps = VariantProps<typeof priceVariants> & {
  amount: number;
  currency: string;
  className?: string;
};

/** A price as buyers and sellers read it: "10,000 USD", with even-width digits so figures line up. */
export const Price = ({ amount, currency, size, className }: PriceProps) => (
  <span className={cn(priceVariants({ size }), className)}>{formatPrice(amount, currency)}</span>
);
