'use client';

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
    <div className="flex flex-col gap-3 border-t border-border bg-muted/50 p-4">
      <p className="text-sm">
        <span className="font-semibold">Verify your phone to make offers.</span> The seller only gets your number if you agree on a deal.
      </p>
      {verificationStep === 'waiting' && verificationLink && <TelegramLinkPanel url={verificationLink.url} />}
      {verificationStep === 'verifying' && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status"><Spinner className="size-4" /> Verifying…</p>
      )}
      {(verificationStep === 'idle' || verificationStep === 'expired') && (
        <Button type="button" onClick={() => void start()}>
          {verificationStep === 'expired' ? 'Try again with Telegram' : 'Verify with Telegram'}
        </Button>
      )}
      {smsEnabled && verificationStep !== 'waiting' && verificationStep !== 'verifying' && <SmsVerify />}
    </div>
  );
};
