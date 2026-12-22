/** "10,000 USD": whole amounts, thousands separators, the currency code after (clear for USD, GEL and EUR alike). */
export function formatPrice(amount: number, currency: string): string {
  return `${Math.round(amount).toLocaleString('en-US')} ${currency}`;
}
