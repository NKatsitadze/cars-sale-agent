import { createHmac, randomInt, timingSafeEqual } from 'crypto';

/** A random 6-digit code (leading zeros allowed). */
export function createSmsCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

/** Keyed hash of the code, tied to the phone number: a leaked Redis can't be used to read or reuse codes. */
export function hashSmsCode(secret: string, phone: string, code: string): string {
  return createHmac('sha256', secret).update(`${phone}:${code}`).digest('hex');
}

/** Constant-time check of a typed code against the stored hash. */
export function matchesSmsCode(secret: string, phone: string, code: string, hash: string): boolean {
  const given = Buffer.from(hashSmsCode(secret, phone, code));
  const expected = Buffer.from(hash);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
