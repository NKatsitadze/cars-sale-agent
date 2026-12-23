import { type FeatureCard, type HomeStat } from '@/features/marketing/types/home';

/** The three steps, for private sellers. Claims here must stay true to what the app does. */
export const HOME_FEATURES: FeatureCard[] = [
  {
    label: 'Step 1',
    title: 'Your facts, nothing else',
    description:
      'Paste your ad and add photos: the AI drafts the details, flaws included, and you confirm them. Buyers only get answers from what you confirmed.',
    icon: 'facts',
  },
  {
    label: 'Step 2',
    title: 'Your price, your rules',
    description:
      'Set an asking price and a secret minimum. Lowballers hear your price; serious buyers who move up earn small steps. ' +
      'The minimum is never shown to anyone, the AI included.',
    icon: 'price',
  },
  {
    label: 'Step 3',
    title: 'Only real deals reach you',
    description:
      "A deal arrives in Telegram with the buyer's verified phone, the price, the flaws they accepted and a viewing time. You decide: call them, or decline.",
    icon: 'deal',
  },
];

export const HOME_STATS: HomeStat[] = [
  { value: '24/7', label: 'Answers buyers from your facts' },
  { value: 'Code', label: 'Decides every price, never the AI' },
  { value: 'Any language', label: 'Georgian, Russian, English and more' },
];
