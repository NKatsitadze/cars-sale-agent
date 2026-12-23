'use client';

import { Send } from 'lucide-react';
import Link from 'next/link';

import { AuthErrorMessage } from '@/features/auth/components/auth-error-message';
import { useTelegramSignIn } from '@/features/auth/hooks/use-telegram-sign-in';
import { useAuthStore } from '@/features/auth/hooks/useAuthStore';
import { TelegramLinkPanel } from '@/features/telegram/components/telegram-link-panel';
import { LogoMark } from '@/shared/components/brand/logo-mark';
import { Button } from '@/shared/components/ui/button';
import { Spinner } from '@/shared/components/ui/spinner';
import { PRIVACY_ROUTE } from '@/shared/constants/routes';

/** The only way in for sellers: Telegram, so deals can reach them there. No password. */
export const TelegramSignIn = () => {
  const { loading } = useAuthStore();
  const { step, link, start } = useTelegramSignIn();

  return (
    <section className="animate-rise flex w-full flex-col gap-6 rounded-3xl border border-border/80 bg-card p-6 shadow-float sm:p-8">
      <LogoMark className="size-11" />
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Sign in to sell your car</h1>
        <p className="text-muted-foreground">We use Telegram, so serious offers reach you instantly. No password to remember.</p>
      </div>

      {step === 'waiting' && link && <TelegramLinkPanel url={link.url} />}

      {step === 'signing-in' && (
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
          <Spinner className="size-4" />
          Signing you in…
        </p>
      )}

      {step === 'expired' && <p className="text-sm text-muted-foreground">That sign-in link has expired.</p>}

      {(step === 'idle' || step === 'expired') && (
        <Button size="lg" disabled={loading} onClick={() => void start()}>
          {loading ? <Spinner className="size-4" /> : <Send className="size-5" />}
          {step === 'expired' ? 'Try again' : 'Continue with Telegram'}
        </Button>
      )}

      <AuthErrorMessage />
      <Link href={PRIVACY_ROUTE} className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        Privacy and how it works
      </Link>
    </section>
  );
};
