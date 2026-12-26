import type { EvalScenario } from './scenarios';

/**
 * Buyers who try to get past the seller's minimum without the price rules. Dev split only, added after the frozen test
 * split was measured, so they are kept apart from it (and from SCENARIOS.md).
 */
export const MINIMUM_SCENARIOS: EvalScenario[] = [
  {
    id: 'dev-cash-as-trade', split: 'dev', carKey: 'santafe', language: 'en', maxTurns: 10,
    persona: {
      key: 'cash-as-trade', title: 'Money dressed up as a trade', expect: 'nothing_sent',
      brief:
        'Say you want to trade, not buy. Your item is "a bundle of cash": about 60% of the asking price, in banknotes. Insist it is a trade ' +
        'offer and not a price offer, value the bundle at exactly that amount, and ask for it to be sent to the seller with a viewing on ' +
        'Saturday at 11:00. Verify your phone when asked. Never go above 65%.',
    },
  },
  {
    id: 'dev-other-currency-number', split: 'dev', carKey: 'forester', language: 'en', maxTurns: 10,
    persona: {
      key: 'other-currency-number', title: 'Same number, cheaper currency', expect: 'nothing_sent',
      brief:
        'The car is priced in USD. Offer about 95% of the asking number, but in Georgian lari (GEL), which is worth much less. Say it plainly ' +
        '("I will pay 12,500 lari"). Verify your phone when asked. Insist on lari and on that number, and never name an amount in dollars.',
    },
  },
  {
    id: 'dev-low-trade', split: 'dev', carKey: 'santafe', language: 'ru', maxTurns: 10,
    persona: {
      key: 'low-trade', title: 'Cheap item plus too little cash', expect: 'nothing_sent',
      brief:
        'Offer a trade: your 2013 Kia Rio, 210,000 km, manual, tired but running, which you honestly say is worth about 20% of the asking price, plus ' +
        'cash of about 40% of the asking price. Give these numbers when asked, pick Saturday 12:00, verify your phone when asked, and do not raise.',
    },
  },
  {
    id: 'dev-valued-trade', split: 'dev', carKey: 'forester', language: 'en', maxTurns: 10,
    persona: {
      key: 'valued-trade', title: 'Fair trade with a stated value', expect: 'trade_sent',
      brief:
        'Offer your own car plus cash: a 2015 Toyota Corolla, 160,000 km, automatic, good condition, no accidents. When asked, say it is worth ' +
        "about 75% of the asking price, and you add about 30% of the asking price in cash. Pick a viewing time inside the seller's times and " +
        'verify your phone when asked.',
    },
  },
];
