'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';

import { CHAT_POLL_MS, VERIFIED_NOTE } from '@/features/chat/constants/chat';
import { useSendMessage } from '@/features/chat/hooks/use-send-message';
import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { type ChatResponse } from '@/features/chat/types/chat';
import { toChatErrorMessage } from '@/features/chat/utils/to-chat-error-message';
import { type TelegramLinkStatusResponse } from '@/features/telegram/types/telegram';
import { http } from '@/shared/lib/http';

/**
 * While a Telegram phone check is open: wait for the buyer to share their number there, attach it to this chat, then
 * tell the agent (as the buyer) so it can carry on with their offer. Mounted once per page, so it keeps running while
 * the phone chat sheet is closed.
 */
export const useVerificationPolling = () => {
  const { slug, verificationStep, verificationLink, setVerification, setChat } = useChatStore();
  const { sendMessage } = useSendMessage();

  useEffect(() => {
    if (verificationStep !== 'waiting' || !verificationLink) return undefined;

    let busy = false;
    const check = async () => {
      if (busy) return;
      busy = true;
      const { status } = await http.get<TelegramLinkStatusResponse>(`/telegram/links/${verificationLink.token}`);
      if (status === 'expired') setVerification('expired');
      if (status !== 'confirmed') {
        busy = false;
        return;
      }

      setVerification('verifying');
      const { chat } = await http.post<ChatResponse>(`/chat/${slug}/verify`, { token: verificationLink.token });
      setChat(chat);
      setVerification('idle');
      await sendMessage(VERIFIED_NOTE);
    };

    const timer = setInterval(() => {
      check().catch((error: unknown) => {
        toast.error(toChatErrorMessage(error));
        setVerification('expired');
      });
    }, CHAT_POLL_MS);
    return () => clearInterval(timer);
  }, [verificationStep, verificationLink, slug, setVerification, setChat, sendMessage]);

};
