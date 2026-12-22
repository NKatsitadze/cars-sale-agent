export type SellState = {
  /** 0-based index into SELL_STEPS. */
  step: number;
  /** Notes the AI wasn't sure about (shown on the details step). */
  unclear: string[];
  reading: boolean;
  publishing: boolean;
};

export type SellActions = {
  setStep: (step: number) => void;
  setUnclear: (unclear: string[]) => void;
  setReading: (reading: boolean) => void;
  setPublishing: (publishing: boolean) => void;
  reset: () => void;
};

export type SellStore = SellState & SellActions;
