'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { TELEGRAM_SIGN_IN_POLL_MS } from '@/features/auth/constants/auth';
import { useAuthStore } from '@/features/auth/hooks/useAuthStore';
import { type AuthUserResponse, type TelegramSignInLink, type TelegramSignInStep } from '@/features/auth/types/auth';
import { getSafeRedirect } from '@/features/auth/utils/safe-redirect';
import { toAuthErrorCode } from '@/features/auth/utils/to-auth-error-code';
import { type CreateTelegramLinkResponse, type TelegramLinkStatusResponse } from '@/features/telegram/types/telegram';
import { http } from '@/shared/lib/http';

/**
 * Seller sign-in through Telegram: create a one-time link, wait while the seller presses Start in the bot,
 * then exchange the confirmed link for a session.
 */
export const useTelegramSignIn = () => {
  const { setUser, setLoading, setError } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [link, setLink] = useState<TelegramSignInLink | null>(null);
  const [step, setStep] = useState<TelegramSignInStep>('idle');

  const start = async () => {
    setError(null);
    setLoading(true);
    try {
      const { token, url } = await http.post<CreateTelegramLinkResponse>('/telegram/links', { purpose: 'seller-sign-in' });
      setLink({ token, url });
      setStep('waiting');
    } catch (error) {
      setError(toAuthErrorCode(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (step !== 'waiting' || !link) return undefined;

    const finish = async () => {
      setStep('signing-in');
      const { user } = await http.post<AuthUserResponse>('/auth/telegram', { token: link.token });
      setUser(user);
      router.replace(getSafeRedirect(searchParams.get('callbackUrl')));
      router.refresh();
    };

    const check = async () => {
      try {
        const { status } = await http.get<TelegramLinkStatusResponse>(`/telegram/links/${link.token}`);
        if (status === 'expired') setStep('expired');
        if (status === 'confirmed') await finish();
      } catch (error) {
        setError(toAuthErrorCode(error));
        setStep('expired');
      }
    };

    const timer = setInterval(() => void check(), TELEGRAM_SIGN_IN_POLL_MS);
    return () => clearInterval(timer);
  }, [step, link, router, searchParams, setError, setUser]);

  return { step, link, start };
};
