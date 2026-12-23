'use client';

import { toast } from 'sonner';

import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { toChatErrorMessage } from '@/features/chat/utils/to-chat-error-message';
import { type CreateTelegramLinkResponse } from '@/features/telegram/types/telegram';
import { http } from '@/shared/lib/http';

/** Starts the phone check through the Telegram bot: a one-time link the buyer opens to share their number. */
export const useVerifyPhone = () => {
  const { setVerification } = useChatStore();

  const start = async () => {
    try {
      const { token, url } = await http.post<CreateTelegramLinkResponse>('/telegram/links', { purpose: 'buyer-phone' });
      setVerification('waiting', { token, url });
    } catch (error) {
      toast.error(toChatErrorMessage(error));
    }
  };

  return { start };
};
