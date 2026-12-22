import { type Tool } from '@anthropic-ai/sdk/resources/messages';

/** The agent's tools. Strict schemas; the inputs are checked again in code (validations/agent-tools.ts). */
export const AGENT_TOOLS: Tool[] = [
  {
    name: 'make_offer',
    description: [
      "Checks the buyer's offer against the seller's pricing rules and returns what to say.",
      'Call it every time the buyer names a price they would pay. The result gives the one seller price you may say and what to do next.',
    ].join(' '),
    strict: true,
    input_schema: {
      type: 'object',
      properties: { amount: { type: 'integer', description: "The buyer's offer as a whole number, in the listing's currency." } },
      required: ['amount'],
      additionalProperties: false,
    },
  },
  {
    name: 'propose_deal',
    description: [
      'Sends the agreed deal, or the offer to pass on, to the seller with the viewing time the buyer agreed.',
      'Call it only after make_offer said the price is agreed or will be passed on, and the buyer confirmed the known flaws and a time.',
    ].join(' '),
    strict: true,
    input_schema: {
      type: 'object',
      properties: { viewing_time: { type: 'string', description: "The agreed viewing day and time, e.g. 'Saturday 11:00'." } },
      required: ['viewing_time'],
      additionalProperties: false,
    },
  },
  {
    name: 'submit_trade',
    description: [
      'Checks a trade offer (an item instead of, or plus, cash) and sends it to the seller if it is worth considering.',
      'Call it once the buyer has described the item (for a car: make, model, year, mileage, condition), any cash either way, and a viewing time.',
    ].join(' '),
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        item: { type: 'string', description: 'What the buyer offers, in their words, in English.' },
        cash_from_buyer: { type: 'integer', description: 'Cash the buyer adds on top of the item, 0 if none.' },
        cash_from_seller: { type: 'integer', description: 'Cash the buyer asks the seller to add, 0 if none.' },
        viewing_time: { type: 'string', description: "The agreed viewing day and time, e.g. 'Saturday 11:00'." },
      },
      required: ['item', 'cash_from_buyer', 'cash_from_seller', 'viewing_time'],
      additionalProperties: false,
    },
  },
  {
    name: 'log_unanswered',
    description: "Records a buyer question the listing doesn't answer, so the seller can add the answer. Then tell the buyer the seller didn't include it.",
    strict: true,
    input_schema: {
      type: 'object',
      properties: { question: { type: 'string', description: "The buyer's question, short, in English." } },
      required: ['question'],
      additionalProperties: false,
    },
  },
  {
    name: 'end_conversation',
    description: 'Ends the chat for good. Only for abuse after one polite warning, a clear scam, or spam.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: { reason: { type: 'string', enum: ['abusive', 'scam', 'spam'] } },
      required: ['reason'],
      additionalProperties: false,
    },
  },
];
