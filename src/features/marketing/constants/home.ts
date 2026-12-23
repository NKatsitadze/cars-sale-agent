import { type DemoMessage, type FaqItem, type FeatureCard, type HomePoint } from '@/features/marketing/types/home';

/** Claims on the home page must stay true to what the app does (see the README and the privacy page). */
export const HERO = {
  eyebrow: 'For private car sellers',
  title: 'Sell your car without answering the same calls all day.',
  subtitle:
    'Put a link or a QR code in your ad instead of your phone number. An AI assistant answers buyers from your facts, ' +
    "negotiates within your limits, and messages you only when there's a real deal.",
  note: 'Sign in with Telegram. No password.',
} as const;

/** The sample chat in the hero: the same hold, counter and deal the real engine produces. */
export const DEMO_CAR = { name: 'Toyota Prius 2015', price: 10_000, currency: 'USD', bodyType: 'hatchback', color: 'white' } as const;

export const DEMO_CHAT: DemoMessage[] = [
  { from: 'buyer', text: 'Would you take 8,500?' },
  { from: 'agent', text: "The seller's price stays at 10,000 USD. What makes you think the car is worth less?" },
  { from: 'buyer', text: 'OK, I could do 9,500.' },
  { from: 'agent', text: 'The seller can do 9,800 USD. Shall we go ahead?' },
];

export const DEMO_DEAL = {
  title: 'New deal: Toyota Prius 2015',
  price: '9,800 USD · Saturday 12:00',
  accepted: 'Accepted: scratch on the rear bumper',
  phone: "Buyer's verified phone included",
} as const;

export const HOME_VALUES: HomePoint[] = [
  {
    icon: 'clock',
    title: 'Answers buyers 24/7',
    description: 'Only from the facts you confirmed, in Georgian, Russian, English or any other language.',
  },
  {
    icon: 'lock',
    title: 'Your minimum stays secret',
    description: "It's kept by the code that decides prices. Buyers never see it, and neither does the AI.",
  },
  {
    icon: 'bell',
    title: 'Only real deals reach you',
    description: 'Lowballers and scam offers are filtered out first. You get a verified buyer, a price and a time.',
  },
];

export const HOME_STEPS: FeatureCard[] = [
  {
    title: 'Your facts, nothing else',
    description:
      'Paste your ad and add photos: the AI drafts the details, flaws included, and you confirm them. ' +
      'Buyers only get answers from what you confirmed.',
  },
  {
    title: 'Your price, your rules',
    description: 'Set an asking price and a secret minimum. Lowballers hear your price; serious buyers who move up earn small steps.',
  },
  {
    title: 'Only real deals reach you',
    description:
      "A deal arrives in Telegram with the buyer's verified phone, the price, the flaws they accepted and a viewing time. " +
      'You call them, or decline.',
  },
];

export const BUYER_POINTS: HomePoint[] = [
  { icon: 'bot', title: 'Told it’s an AI', description: 'The chat says so from the first message.' },
  { icon: 'flaws', title: 'Flaws up front', description: 'Every known flaw is listed in words, with where it is.' },
  { icon: 'wallet', title: 'No payment before the viewing', description: 'The assistant never asks for money or card details.' },
  {
    icon: 'phone',
    title: 'Their number stays private',
    description: 'A buyer verifies their phone to make an offer. You only get it when a deal is agreed.',
  },
];

export const HOME_FAQ: FaqItem[] = [
  {
    question: 'Can the assistant agree to a price lower than I want?',
    answer: 'No. Every price comes from code that holds your minimum. The AI never sees it, so it can’t be talked into going lower.',
  },
  {
    question: 'What if a buyer asks something my ad doesn’t cover?',
    answer:
      'The assistant says you didn’t include it and suggests checking at the viewing. ' +
      'The question appears on your car’s page, so you see what buyers want to know.',
  },
  {
    question: 'How do deals reach me?',
    answer:
      'In Telegram, from our bot: the price, the flaws the buyer accepted, a viewing time and their verified phone number. ' +
      'You call them, or tap Decline.',
  },
  { question: 'Are my photos kept?', answer: 'No. They’re read once to draft your car’s details and flaws, then thrown away.' },
  { question: 'How long are chats kept?', answer: 'Chats and buyers’ phone numbers are deleted 30 days after the last message.' },
];
