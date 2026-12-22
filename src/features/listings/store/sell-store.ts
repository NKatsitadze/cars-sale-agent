import { createStore } from 'zustand/vanilla';

import { type SellState, type SellStore } from '@/features/listings/types/sell';

const DEFAULT_SELL_STATE: SellState = { step: 0, unclear: [], reading: false, publishing: false };

/** UI state of the sell flow. The listing itself lives in the react-hook-form form until it is published. */
export const createSellStore = (initState: Partial<SellState> = {}) =>
  createStore<SellStore>()((set) => ({
    ...DEFAULT_SELL_STATE,
    ...initState,
    setStep: (step) => set({ step }),
    setUnclear: (unclear) => set({ unclear }),
    setReading: (reading) => set({ reading }),
    setPublishing: (publishing) => set({ publishing }),
    reset: () => set(DEFAULT_SELL_STATE),
  }));
