'use client';

import Link from 'next/link';

import { AuthErrorMessage } from '@/features/auth/components/auth-error-message';
import { useTelegramSignIn } from '@/features/auth/hooks/use-telegram-sign-in';
import { useAuthStore } from '@/features/auth/hooks/useAuthStore';
import { TelegramLinkPanel } from '@/features/telegram/components/telegram-link-panel';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Spinner } from '@/shared/components/ui/spinner';

/** The only way in for sellers: Telegram, so deals can reach them there. No password. */
export const TelegramSignIn = () => {
  const { loading } = useAuthStore();
  const { step, link, start } = useTelegramSignIn();

  return (
    <Card className="animate-rise w-full max-w-md">
      <CardHeader className="gap-2">
        <CardTitle>
          <h1 className="text-2xl font-bold">Sign in to sell your car</h1>
        </CardTitle>
        <CardDescription className="text-base">
          We use Telegram, so serious offers reach you instantly. No password to remember.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {step === 'waiting' && link && <TelegramLinkPanel url={link.url} />}

        {step === 'signing-in' && (
          <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
            <Spinner className="size-4" />
            Signing you in…
          </p>
        )}

        {step === 'expired' && <p className="text-sm text-muted-foreground">That sign-in link has expired.</p>}

        {(step === 'idle' || step === 'expired') && (
          <Button size="lg" className="h-12 text-base font-semibold" disabled={loading} onClick={() => void start()}>
            {loading && <Spinner className="size-4" />}
            {step === 'expired' ? 'Try again' : 'Continue with Telegram'}
          </Button>
        )}

        <AuthErrorMessage />
        <Link href="/privacy" className="text-center text-xs text-muted-foreground underline-offset-4 hover:underline">Privacy and how it works</Link>
      </CardContent>
    </Card>
  );
};
