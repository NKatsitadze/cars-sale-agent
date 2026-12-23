'use client';

import { type FormEvent, useState } from 'react';

import { useSmsCode } from '@/features/chat/hooks/use-sms-code';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';

/** The SMS way to verify: a Georgian mobile number, then the 6-digit code. */
export const SmsVerify = () => {
  const { step, sentTo, pending, sendCode, checkCode, changeNumber } = useSmsCode();
  const [value, setValue] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (step === 'phone') void sendCode(value).then(() => setValue(''));
    else void checkCode(value);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <p className="text-xs font-medium text-muted-foreground">
        {step === 'phone' ? 'Or get a code by SMS (Georgian numbers):' : `We sent a 6-digit code to ${sentTo}.`}
      </p>
      <div className="flex gap-2">
        {step === 'phone' ? (
          <Input value={value} onChange={(event) => setValue(event.target.value)} type="tel" inputMode="tel" autoComplete="tel-national"
            placeholder="555 12 34 56" aria-label="Your mobile number" />
        ) : (
          <Input value={value} onChange={(event) => setValue(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric"
            autoComplete="one-time-code" placeholder="123456" aria-label="SMS code" className="tracking-widest tabular-nums" />
        )}
        <Button type="submit" variant="outline" className="h-11 shrink-0" disabled={pending || (step === 'code' ? value.length !== 6 : !value.trim())}>
          {step === 'phone' ? 'Send code' : 'Verify'}
        </Button>
      </div>
      {step === 'code' && (
        <button type="button" className="self-start text-xs font-medium text-primary underline-offset-4 hover:underline" onClick={changeNumber}>
          Use another number or send a new code
        </button>
      )}
    </form>
  );
};
