import { Suspense } from 'react';

import { TelegramSignIn } from '@/features/auth/components/telegram-sign-in';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sign in' };

export default function SignInPage() {
  // The sign-in hook reads `?callbackUrl` via useSearchParams, which needs a Suspense boundary.
  return (
    <Suspense>
      <TelegramSignIn />
    </Suspense>
  );
}
