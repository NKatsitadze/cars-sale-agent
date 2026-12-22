/** Telegram contact numbers come with or without "+" and sometimes with spaces; store them as +digits. */
export function normalizePhone(phone: string): string {
  return `+${phone.replace(/\D/g, '')}`;
}
