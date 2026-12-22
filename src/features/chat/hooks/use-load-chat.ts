'use client';

import { useEffect } from 'react';

import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { type ChatResponse } from '@/features/chat/types/chat';
import { http } from '@/shared/lib/http';

type LoadChatParams = { slug: string; carName: string; closed: boolean; smsEnabled: boolean };

/** Opens the chat panel for this car and loads this device's earlier messages, if any. */
export const useLoadChat = ({ slug, carName, closed, smsEnabled }: LoadChatParams) => {
  const { open, setChat } = useChatStore();

  useEffect(() => {
    open({ slug, carName, closed, smsEnabled });
    http
      .get<ChatResponse>(`/chat/${slug}`)
      .then(({ chat }) => setChat(chat))
      .catch(() => setChat({ messages: [], verified: false, verificationRequested: false, dealStatus: null, ended: false }));
  }, [slug, carName, closed, smsEnabled, open, setChat]);
};
