'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { VERIFIED_NOTE } from '@/features/chat/constants/chat';
import { useSendMessage } from '@/features/chat/hooks/use-send-message';
import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { type ChatResponse, type SmsCodeSentResponse } from '@/features/chat/types/chat';
import { toChatErrorMessage } from '@/features/chat/utils/to-chat-error-message';
import { http } from '@/shared/lib/http';

type SmsStep = 'phone' | 'code';

/** Phone check by SMS: send a code to a Georgian mobile, then check it. On success the agent carries on with the offer. */
export const useSmsCode = () => {
  const { slug, setChat } = useChatStore();
  const { sendMessage } = useSendMessage();
  const [step, setStep] = useState<SmsStep>('phone');
  const [sentTo, setSentTo] = useState('');
  const [pending, setPending] = useState(false);

  const run = async (action: () => Promise<void>) => {
    setPending(true);
    try {
      await action();
    } catch (error) {
      toast.error(toChatErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  const sendCode = (phone: string) =>
    run(async () => {
      const sent = await http.post<SmsCodeSentResponse>(`/chat/${slug}/sms`, { phone });
      setSentTo(sent.phone);
      setStep('code');
    });

  const checkCode = (code: string) =>
    run(async () => {
      const { chat } = await http.post<ChatResponse>(`/chat/${slug}/sms/verify`, { code });
      setChat(chat);
      await sendMessage(VERIFIED_NOTE);
    });

  return { step, sentTo, pending, sendCode, checkCode, changeNumber: () => setStep('phone') };
};
