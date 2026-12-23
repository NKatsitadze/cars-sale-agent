'use client';

import { ShieldCheck } from 'lucide-react';

import { SmsVerify } from '@/features/chat/components/sms-verify';
import { useVerifyPhone } from '@/features/chat/hooks/use-verify-phone';
import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { TelegramLinkPanel } from '@/features/telegram/components/telegram-link-panel';
import { Button } from '@/shared/components/ui/button';
import { Spinner } from '@/shared/components/ui/spinner';

/** Offers need a verified phone: one buyer, one negotiation. The seller gets the number only if a deal is agreed. */
export const VerifyPhone = () => {
  const { verificationStep, verificationLink, smsEnabled } = useChatStore();
  const { start } = useVerifyPhone();

  return (
    <div className="flex flex-col gap-3 border-t border-border bg-accent p-4">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm">
          <span className="font-bold">Verify your phone to make an offer.</span>{' '}
          <span className="text-muted-foreground">The seller only gets your number if you agree on a deal.</span>
        </p>
      </div>
      {verificationStep === 'waiting' && verificationLink && <TelegramLinkPanel url={verificationLink.url} />}
      {verificationStep === 'verifying' && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <Spinner className="size-4" /> Verifying…
        </p>
      )}
      {(verificationStep === 'idle' || verificationStep === 'expired') && (
        <Button type="button" onClick={() => void start()} className="h-11">
          {verificationStep === 'expired' ? 'Try again with Telegram' : 'Verify with Telegram'}
        </Button>
      )}
      {smsEnabled && verificationStep !== 'waiting' && verificationStep !== 'verifying' && <SmsVerify />}
    </div>
  );
};
