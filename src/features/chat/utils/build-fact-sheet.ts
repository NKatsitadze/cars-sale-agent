import { type PublicListing } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { formatPrice } from '@/features/listings/utils/format-price';

const DEAL_TYPE_LINES = {
  inspection:
    'A price agreed here is subject to the viewing. The buyer accepts the known flaws; at the viewing only new, unlisted ' +
    'problems can change the price.',
  'offers-only': 'You never agree a price. Offers that make_offer accepts are passed to the seller, who decides.',
} as const;

/** Spelled out, so a translation can't turn "weekdays" into some other set of days. */
const DAYS = { 'every-day': 'every day', weekdays: 'Monday to Friday', weekends: 'Saturday and Sunday' } as const;

const list = (lines: string[]) => (lines.length ? lines.map((line) => `- ${line}`).join('\n') : '- none');

/**
 * The car's facts as the agent reads them, wrapped in <listing> tags because they are seller-written data.
 * Built from the buyer-facing listing, which has no floor and no negotiation style. Open chats compare their stored sheet
 * with a new one, so a change of wording here reaches each of them once as a "listing changed" note.
 */
export function buildFactSheet(listing: PublicListing): string {
  const { car } = listing;
  const specs = [
    `Mileage: ${car.mileageKm.toLocaleString('en-US')} km`,
    `Fuel: ${car.fuel}`,
    `Gearbox: ${car.gearbox}`,
    car.engine && `Engine: ${car.engine}`,
    car.bodyType && `Body: ${car.bodyType}`,
    car.color && `Color: ${car.color}`,
  ].filter(Boolean);
  const trades = listing.trades.allowed
    ? `considered. Seller's rules: ${listing.trades.rules || 'none given'}. Trade offers go through submit_trade.`
    : "the seller doesn't take trades.";

  return [
    '<listing>',
    `Car: ${carTitle(car)}`,
    `Asking price: ${formatPrice(listing.askingPrice, listing.currency)}`,
    specs.join(' · '),
    `Deal type: ${DEAL_TYPE_LINES[listing.dealType]}`,
    'Highlights:',
    list(listing.highlights),
    'Known flaws (already in the price):',
    list(listing.flaws.map((flaw) => `${flaw.description} (${flaw.location})`)),
    "Seller's answers:",
    list(listing.facts.map((fact) => `${fact.topic}: ${fact.detail}`)),
    `Viewing times: ${listing.viewing.map((slot) => `${DAYS[slot.days]} ${slot.from}-${slot.to}`).join('; ')}`,
    `Viewing area: ${listing.meetingArea}`,
    `Trades: ${trades}`,
    `Last updated by the seller: ${listing.confirmedAt.slice(0, 10)}`,
    '</listing>',
  ].join('\n');
}
