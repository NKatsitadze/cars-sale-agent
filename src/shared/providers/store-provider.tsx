'use client';

import { type ReactNode, useState } from 'react';

import { AuthStoreContext } from '@/features/auth/hooks/useAuthStore';
import { createAuthStore } from '@/features/auth/store/auth-store';
import { type User } from '@/features/auth/types/user';
import { ChatStoreContext } from '@/features/chat/hooks/useChatStore';
import { createChatStore } from '@/features/chat/store/chat-store';
import { SellStoreContext } from '@/features/listings/hooks/useSellStore';
import { createSellStore } from '@/features/listings/store/sell-store';

export type StoreProviderProps = {
  children: ReactNode;
  /** Read on the server (root layout) so the first render already knows who is signed in. */
  initialUser: User | null;
};

export const StoreProvider = ({ children, initialUser }: StoreProviderProps) => {
  const [authStore] = useState(() => createAuthStore({ user: initialUser }));
  const [sellStore] = useState(() => createSellStore());
  const [chatStore] = useState(() => createChatStore());

  return (
    <AuthStoreContext.Provider value={authStore}>
      <SellStoreContext.Provider value={sellStore}>
        <ChatStoreContext.Provider value={chatStore}>{children}</ChatStoreContext.Provider>
      </SellStoreContext.Provider>
    </AuthStoreContext.Provider>
  );
};
