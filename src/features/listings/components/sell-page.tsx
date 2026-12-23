import { SellWizard } from '@/features/listings/components/sell-wizard';

/** The sell flow in a narrow, phone-friendly column. */
export const SellPage = () => (
  <div className="animate-rise flex flex-col gap-6">
    <div className="flex flex-col gap-1">
      <h1 className="text-3xl font-extrabold tracking-tight">Sell a car</h1>
      <p className="text-muted-foreground">Four short steps. Nothing goes live until you publish.</p>
    </div>
    <SellWizard />
  </div>
);
