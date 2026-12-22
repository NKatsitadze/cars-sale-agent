import { PrivacyPage } from '@/features/marketing/components/privacy-page';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacy' };

export default function Privacy() {
  return <PrivacyPage />;
}
