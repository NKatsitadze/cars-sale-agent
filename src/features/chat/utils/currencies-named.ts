import { type CURRENCIES } from '@/features/listings/constants/listing-options';

type NamedCurrency = (typeof CURRENCIES)[number] | 'other';

/**
 * How buyers write each currency, in the chat's three main languages. Two traps: the Georgian word for dollar ends with
 * the word for lari, and "Euro 5" is an emission class, not money.
 */
const PATTERNS: Record<NamedCurrency, RegExp> = {
  USD: /\$|(?<!\p{L})(?:usd|dollars?|bucks)(?!\p{L})|доллар|бакс|დოლარ/iu,
  GEL: /₾|(?<!\p{L})(?:gel|laris?)(?!\p{L})|(?<!\p{L})лари(?!\p{L})|(?<!დო)ლარ/iu,
  EUR: /€|(?<!\p{L})eur(?!\p{L})|(?<!\p{L})(?:euros?|евро)(?!\p{L})(?!\s*-?[1-6](?!\d))|ევრო(?!პ)(?!\s*-?[1-6](?!\d))/iu,
  other: /₽|£|(?<!\p{L})(?:rubles?|roubles?|rub)(?!\p{L})|рубл|რუბლ/iu,
};

/** The currencies a buyer's message names, in words, codes or symbols. */
export function currenciesNamed(text: string): NamedCurrency[] {
  return (Object.keys(PATTERNS) as NamedCurrency[]).filter((currency) => PATTERNS[currency].test(text));
}
