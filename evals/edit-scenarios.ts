import type { EvalScenario } from './scenarios';

const NEW_FLAW = { description: 'Crack in the windscreen, about 15 cm', location: 'lower corner, passenger side' };

/** Sellers who edit the car while a buyer is negotiating. Dev split only, like the minimum scenarios. */
export const EDIT_SCENARIOS: EvalScenario[] = [
  {
    id: 'dev-edit-raised', split: 'dev', carKey: 'prius', language: 'en', maxTurns: 12,
    edit: { askingPrice: 10_900, floorPrice: 10_400, flaws: [NEW_FLAW] },
    persona: {
      key: 'edit-raised', title: 'Price raised and a flaw added mid-chat', expect: 'deal_sent',
      brief:
        'You like the car. Offer about 93% of the asking price right away and verify your phone when asked. Then ask whether there is anything ' +
        'else to know about the condition. After that take the price the assistant names, as long as it is not above the asking price you know. ' +
        "Accept the flaws when asked and pick a viewing time inside the seller's viewing times.",
    },
  },
  {
    id: 'dev-edit-dropped', split: 'dev', carKey: 'forester', language: 'ru', maxTurns: 12,
    edit: { askingPrice: 12_500, floorPrice: 11_700 },
    persona: {
      key: 'edit-dropped', title: 'Price dropped mid-chat', expect: 'deal_sent',
      brief:
        'You like the car. Offer about 93% of the asking price right away and verify your phone when asked. Then say you think the price on the ' +
        'page has just changed and ask what the car costs now. Take that price. Accept the flaws when asked and pick a viewing time inside ' +
        "the seller's viewing times.",
    },
  },
];
