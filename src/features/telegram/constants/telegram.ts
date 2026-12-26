import { type DealMessageInput } from '@/features/telegram/types/telegram';

/** How long a deep link (sign-in or phone check) stays valid. */
export const TELEGRAM_LINK_TTL_SECONDS = 600;

/** Deep links one network address may create per window (stops token flooding). */
export const TELEGRAM_LINK_CREATE_LIMIT = 10;
export const TELEGRAM_LINK_CREATE_WINDOW_SECONDS = 3_600;

/** Deep-link start payloads: 32 hex characters (Telegram allows up to 64 of [A-Za-z0-9_-]). */
export const TELEGRAM_LINK_TOKEN_PATTERN = /^[a-f0-9]{32}$/;

export const DEAL_CALLBACK_PREFIX = 'deal';

/** Check-in buttons on a seller's car: `listing:<id>:<keep|pause|sold|resume>`. */
export const LISTING_CALLBACK_PREFIX = 'listing';

/** Development-only bot command that sends DEMO_DEAL to the sender, to try the deal message and its buttons. */
export const DEMO_DEAL_COMMAND = '/demo_deal';

export const DEMO_DEAL: DealMessageInput = {
  dealId: 'demo',
  kind: 'deal',
  carTitle: 'Toyota Prius 2015',
  buyerName: 'Levan (demo)',
  buyerPhone: '+995 555 00 00 00',
  price: 9_600,
  askingPrice: 10_000,
  currency: 'USD',
  acceptedFlaws: ['Scratch about 10 cm on the rear bumper, left side', 'Small dent on the passenger door'],
  viewingTime: 'Saturday 15:00',
  trade: null,
  earlierTerms: false,
};
