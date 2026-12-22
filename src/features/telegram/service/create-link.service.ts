import 'server-only';

import { randomBytes } from 'crypto';

import {
  TELEGRAM_LINK_CREATE_LIMIT,
  TELEGRAM_LINK_CREATE_WINDOW_SECONDS,
  TELEGRAM_LINK_TTL_SECONDS,
} from '@/features/telegram/constants/telegram';
import { linkRepository } from '@/features/telegram/repository/link';
import { type CreateLinkServiceParams, type CreateTelegramLinkResponse } from '@/features/telegram/types/telegram';
import { telegram } from '@/shared/lib/telegram';
import { type ServiceResult } from '@/shared/types/common';

/** A one-time t.me deep link. Opening it and pressing Start in Telegram confirms who the person is. */
export async function createLinkService({ purpose, ip }: CreateLinkServiceParams): Promise<ServiceResult<CreateTelegramLinkResponse>> {
  const created = await linkRepository.countCreated(ip, TELEGRAM_LINK_CREATE_WINDOW_SECONDS);
  if (created > TELEGRAM_LINK_CREATE_LIMIT) return { data: { error: 'RATE_LIMITED' }, status: 429 };

  const token = randomBytes(16).toString('hex');
  await linkRepository.save(token, { purpose, status: 'pending', createdAt: Date.now() }, TELEGRAM_LINK_TTL_SECONDS);
  const username = await telegram.getUsername();

  return { data: { token, url: `https://t.me/${username}?start=${token}`, expiresInSeconds: TELEGRAM_LINK_TTL_SECONDS }, status: 201 };
}
