import { SellWizard } from '@/features/listings/components/sell-wizard';

/** The sell flow in a narrow, phone-friendly column. */
export const SellPage = () => {
  return (
    <div className="animate-rise mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-3xl font-bold">Sell a car</h1>
      <SellWizard />
    </div>
  );
};
