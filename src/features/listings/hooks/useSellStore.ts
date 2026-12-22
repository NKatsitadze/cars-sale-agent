'use client';

import { createContext, useContext } from 'react';
import { useStore, type StoreApi } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

import { type SellStore } from '@/features/listings/types/sell';

export const SellStoreContext = createContext<StoreApi<SellStore> | null>(null);

export const useSellStore = () => {
  const store = useContext(SellStoreContext);
  if (!store) throw new Error('useSellStore must be used within StoreProvider');

  return useStore(
    store,
    useShallow((state: SellStore) => ({
      step: state.step,
      unclear: state.unclear,
      reading: state.reading,
      publishing: state.publishing,
      setStep: state.setStep,
      setUnclear: state.setUnclear,
      setReading: state.setReading,
      setPublishing: state.setPublishing,
      reset: state.reset,
    })),
  );
};
