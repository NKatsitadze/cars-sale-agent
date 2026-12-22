import { SellPage } from '@/features/listings/components/sell-page';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sell a car' };

export default function SellRoute() {
  return <SellPage />;
}
