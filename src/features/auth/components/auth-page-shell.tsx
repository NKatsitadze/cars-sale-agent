import { type ReactNode } from 'react';

import { SignInSteps } from '@/features/auth/components/sign-in-steps';
import { Header } from '@/shared/components/layout/header';

type AuthPageShellProps = {
  children: ReactNode;
};

/** Sign-in: the Telegram card, with what happens next beside it (below it on phones). */
export const AuthPageShell = ({ children }: AuthPageShellProps) => (
  <div className="relative flex min-h-screen flex-col">
    <Header />
    <div className="pointer-events-none absolute inset-x-0 top-16 h-80 bg-linear-to-b from-brand-soft/60 to-transparent" aria-hidden="true" />
    <main className="relative mx-auto grid w-full max-w-5xl flex-1 items-center gap-6 px-4 py-10 sm:px-6 md:grid-cols-2 md:gap-10 md:py-16">
      {children}
      <SignInSteps />
    </main>
  </div>
);
