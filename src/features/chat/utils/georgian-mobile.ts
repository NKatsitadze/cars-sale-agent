/**
 * A Georgian mobile number as +995 and 9 digits starting with 5, or null. Accepts the usual ways people type it:
 * "555 12 34 56", "555-123-456", "+995 555 123 456", "995555123456". SMS go only to these numbers.
 */
export function toGeorgianMobile(input: string): string | null {
  const digits = input.replace(/[\s()-]/g, '').replace(/^\+/, '');
  if (!/^\d+$/.test(digits)) return null;
  const local = digits.length === 12 && digits.startsWith('995') ? digits.slice(3) : digits;
  return /^5\d{8}$/.test(local) ? `+995${local}` : null;
}
