import { type DealMessageInput } from '@/features/telegram/types/telegram';
import { dealButtons } from '@/features/telegram/utils/deal-buttons';
import { type TelegramReplyMarkup } from '@/shared/types/telegram';

type DealMessage = { text: string; replyMarkup: TelegramReplyMarkup };

/** Offers are often under the asking price. Without this line, one can look as if it slipped past the minimum. */
const REACHES_MINIMUM = 'This is not below your minimum.';
/** Replaces REACHES_MINIMUM for a buyer who kept earlier terms: their offer may be under today's minimum. */
const EARLIER_TERMS = 'This buyer started before you changed the price, so your earlier price and minimum applied.';
const NOT_AGREED = 'Nothing is agreed yet: you decide whether to take it.';

/** The first lines: what kind of deal, and what is on the table. */
function headline(deal: DealMessageInput, money: (amount: number) => string): string[] {
  const asked = `(you asked ${money(deal.askingPrice)})`;
  if (deal.trade) {
    const { item, itemValue, cashFromBuyer, cashFromSeller } = deal.trade;
    const value = itemValue ? [`The buyer values it at ${money(itemValue)} (not checked)`] : [];
    const fromSeller = cashFromSeller > 0 ? [`The buyer asks you to add ${money(cashFromSeller)}`] : [];
    const cash = cashFromBuyer > 0 ? [`Plus ${money(cashFromBuyer)} from the buyer`] : fromSeller;
    return [`🔄 Trade offer for your ${deal.carTitle}`, '', `Offered: ${item}`, ...value, ...cash, `Your asking price: ${money(deal.askingPrice)}`, NOT_AGREED];
  }
  if (deal.kind === 'offer') {
    const minimum = deal.earlierTerms ? [] : [REACHES_MINIMUM];
    return [`💬 Offer for your ${deal.carTitle}`, '', `Offer: ${money(deal.price)} ${asked}`, ...minimum, NOT_AGREED];
  }
  return [`🚗 Deal for your ${deal.carTitle}`, '', `Price: ${money(deal.price)} ${asked}`, 'Agreed subject to the viewing.'];
}

/**
 * The seller's deal message. Plain text: Telegram makes the phone number tappable to call, and buyer-written text
 * (the name, a trade item) can't inject formatting. Inline buttons can't hold a tel: link, so calling happens from the text.
 */
export function buildDealMessage(deal: DealMessageInput): DealMessage {
  const money = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: deal.currency, maximumFractionDigits: 0 }).format(amount);
  const flaws = deal.acceptedFlaws.length ? deal.acceptedFlaws.map((flaw) => `• ${flaw}`).join('\n') : '• none listed';
  const [title = '', blank = '', ...terms] = headline(deal, money);
  const text = [
    title,
    blank,
    `Buyer: ${deal.buyerName}, ${deal.buyerPhone} (verified)`,
    ...terms,
    ...(deal.earlierTerms ? [EARLIER_TERMS] : []),
    'The buyer accepted these known flaws:',
    flaws,
    `Viewing: ${deal.viewingTime}`,
    '',
    'Call the buyer, then tap In progress, or decline. A deal left unanswered expires after 48 hours.',
  ].join('\n');

  return { text, replyMarkup: dealButtons(deal.dealId, 'new') };
}
