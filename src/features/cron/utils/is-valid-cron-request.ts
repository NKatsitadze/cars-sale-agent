import { timingSafeEqual } from 'crypto';

/** The hourly caller sends `Authorization: Bearer <CRON_SECRET>`. No secret configured means no cron. */
export function isValidCronRequest(authorization: string | null, secret: string | undefined): boolean {
  if (!secret || !authorization) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(authorization);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
