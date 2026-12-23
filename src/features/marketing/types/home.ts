export type FeatureCard = {
  title: string;
  description: string;
};

export type HomePoint = {
  title: string;
  description: string;
  icon: 'clock' | 'lock' | 'bell' | 'bot' | 'wallet' | 'phone' | 'flaws';
};

export type FaqItem = {
  question: string;
  answer: string;
};

/** One line of the sample negotiation on the home page. */
export type DemoMessage = { from: 'buyer' | 'agent'; text: string };
