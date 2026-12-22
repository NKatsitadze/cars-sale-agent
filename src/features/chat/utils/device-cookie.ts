import 'server-only';

import { randomBytes } from 'crypto';

import { cookies } from 'next/headers';

import { DEVICE_COOKIE, DEVICE_COOKIE_MAX_AGE_SECONDS, DEVICE_ID_PATTERN } from '@/features/chat/constants/chat';

/** The buyer's anonymous device id (httpOnly cookie), or undefined if they haven't chatted yet. */
export async function readDeviceId(): Promise<string | undefined> {
  const value = (await cookies()).get(DEVICE_COOKIE)?.value;
  return value && DEVICE_ID_PATTERN.test(value) ? value : undefined;
}

/** Reads the device id, or creates one on the buyer's first message. */
export async function ensureDeviceId(): Promise<string> {
  const existing = await readDeviceId();
  if (existing) return existing;

  const deviceId = randomBytes(16).toString('hex');
  (await cookies()).set(DEVICE_COOKIE, deviceId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DEVICE_COOKIE_MAX_AGE_SECONDS,
  });
  return deviceId;
}
