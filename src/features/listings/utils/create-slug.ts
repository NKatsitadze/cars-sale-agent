import { randomInt } from 'crypto';

/** No 0/O, 1/l/I: easy to read off a printed sign and type by hand. */
const ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
const SLUG_LENGTH = 10;

/** A random public id for a car's buyer link (`/s/<slug>`): ~49 bits, unguessable in practice. */
export function createSlug(): string {
  return Array.from({ length: SLUG_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
}
