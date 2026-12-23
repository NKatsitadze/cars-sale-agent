import { createStore } from 'zustand/vanilla';

import { type ChatState, type ChatStore } from '@/features/chat/types/chat';

const DEFAULT_CHAT_STATE: ChatState = {
  slug: '',
  carName: '',
  closed: false,
  smsEnabled: false,
  messages: [],
  verified: false,
  verificationRequested: false,
  dealStatus: null,
  ended: false,
  loaded: false,
  sending: false,
  verificationStep: 'idle',
  verificationLink: null,
  draft: '',
};

/** The buyer chat panel. Opening another car starts from a clean state. */
export const createChatStore = (initState: Partial<ChatState> = {}) =>
  createStore<ChatStore>()((set) => ({
    ...DEFAULT_CHAT_STATE,
    ...initState,
    open: (car) => set({ ...DEFAULT_CHAT_STATE, ...car }),
    setChat: (chat) => set({ ...chat, loaded: true }),
    addBuyerMessage: (text) => set((state) => ({ messages: [...state.messages, { role: 'buyer', text }] })),
    setSending: (sending) => set({ sending }),
    setVerification: (verificationStep, verificationLink = null) => set({ verificationStep, verificationLink }),
    setDraft: (draft) => set({ draft }),
  }));
