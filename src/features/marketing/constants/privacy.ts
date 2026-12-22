/** The privacy page, in plain words. Keep it true to the code: retention and limits come from the constants used there. */
export const PRIVACY_UPDATED = 'December 2026';

export const PRIVACY_SECTIONS = [
  {
    title: "You're talking to an AI",
    points: [
      "The assistant on a car's page is an AI, not the seller. It only knows what the seller wrote, and it can't check it.",
      "It can't reach the seller during a chat. The seller hears from it only when you agree a deal or make an offer.",
      'Prices are decided by fixed rules set by the seller, not made up by the AI.',
    ],
  },
  {
    title: 'If you are buying',
    points: [
      'We keep your chat messages, a random device id in a cookie (so you can come back to your chat), your offers, and your phone number once you verify it.',
      'Verifying with Telegram also gives us your first name. SMS codes are stored only in scrambled form, for 5 minutes.',
      'Your number goes to the seller only when a deal or offer is sent to them. Other buyers never see it.',
      'Chats, numbers and offers are deleted 30 days after your last message. A deal sent to the seller is kept until it ends, then deleted 30 days later.',
    ],
  },
  {
    title: 'If you are selling',
    points: [
      'We keep your Telegram name and chat (to sign you in and send you deals), your cars, their deals, and the questions buyers asked.',
      'Your lowest price is stored separately and is never shown to buyers or to the AI.',
      'Photos you add are read once by the AI to draft your listing and are never stored.',
      "\"Delete this car and its data\" on a car's page removes the car and everything about it, including buyers' chats and numbers.",
    ],
  },
  {
    title: 'Services we use',
    points: [
      "Anthropic's Claude writes the assistant's replies and drafts listings, so chat messages and listing text are sent to it.",
      'Telegram delivers sign-ins and deal messages, and sender.ge sends SMS codes.',
      'Error reports leave out messages and phone numbers, and keys are removed from them.',
    ],
  },
  {
    title: 'Cookies',
    points: ['One cookie keeps a buyer\'s chat on their device (30 days), and one keeps a seller signed in. No ads, no tracking.'],
  },
  {
    title: 'Stay safe',
    points: ['Never pay in advance or share card details or codes. No payment is needed before the viewing, and we never ask for one.'],
  },
] as const;
