'use client';

import { toast } from 'sonner';

import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { type ChatResponse } from '@/features/chat/types/chat';
import { toChatErrorMessage } from '@/features/chat/utils/to-chat-error-message';
import { http } from '@/shared/lib/http';

/** Sends a buyer message; the reply comes back with the whole chat, so the panel always shows what was saved. */
export const useSendMessage = () => {
  const { slug, addBuyerMessage, setChat, setSending } = useChatStore();

  const sendMessage = async (text: string) => {
    addBuyerMessage(text);
    setSending(true);
    try {
      const { chat } = await http.post<ChatResponse>(`/chat/${slug}`, { message: text });
      setChat(chat);
    } catch (error) {
      toast.error(toChatErrorMessage(error));
      const { chat } = await http.get<ChatResponse>(`/chat/${slug}`).catch(() => ({ chat: null }));
      if (chat) setChat(chat);
    } finally {
      setSending(false);
    }
  };

  return { sendMessage };
};
