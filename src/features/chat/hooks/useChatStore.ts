'use client';

import { createContext, useContext } from 'react';
import { useStore, type StoreApi } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

import { type ChatStore } from '@/features/chat/types/chat';

export const ChatStoreContext = createContext<StoreApi<ChatStore> | null>(null);

export const useChatStore = () => {
  const store = useContext(ChatStoreContext);
  if (!store) throw new Error('useChatStore must be used within StoreProvider');

  return useStore(
    store,
    useShallow((state: ChatStore) => ({
      slug: state.slug,
      carName: state.carName,
      closed: state.closed,
      smsEnabled: state.smsEnabled,
      messages: state.messages,
      verified: state.verified,
      verificationRequested: state.verificationRequested,
      dealStatus: state.dealStatus,
      ended: state.ended,
      loaded: state.loaded,
      sending: state.sending,
      verificationStep: state.verificationStep,
      verificationLink: state.verificationLink,
      draft: state.draft,
      open: state.open,
      setChat: state.setChat,
      addBuyerMessage: state.addBuyerMessage,
      setSending: state.setSending,
      setVerification: state.setVerification,
      setDraft: state.setDraft,
    })),
  );
};
