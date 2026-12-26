/** An amount next to a currency: "$5,000", "9500 lari", "5 000 USD", "7.5k dollars", "9500 ლარი", "5000 долларов". */
const AMOUNT = String.raw`\d(?:[\d\s.,]*\d)?\s*(?:k|к|ათას\S*|тыс\S*)?\s*`;
const MONEY = [
  /[$€₾]\s*\d/,
  /\b(?:usd|gel|eur)\s*\d/i,
  new RegExp(`${AMOUNT}(?:[$€₾]|(?:usd|gel|eur|dollars?|lari|euros?|bucks)\\b|доллар|лари|евро|დოლარ|ლარ|ევრო)`, 'iu'),
];

/**
 * Whether a text names an amount of money. Text a buyer can get in front of the seller (a viewing time, a question, a
 * trade item) must not: offers go through the price rules, never around them.
 */
export function mentionsMoney(text: string): boolean {
  return MONEY.some((pattern) => pattern.test(text));
}
