import 'server-only';

import { randomBytes } from 'crypto';

import { SESSION_IDLE_TTL_SECONDS, SESSION_MAX_AGE_SECONDS } from '@/features/auth/constants/auth';
import { sessionRepository } from '@/features/auth/repository/session';
import { userRepository } from '@/features/auth/repository/user';
import { type AccessTokenPayload, type AuthUserResponse, type TelegramSignInServiceParams } from '@/features/auth/types/auth';
import { setAccessTokenCookie } from '@/features/auth/utils/auth-cookies';
import { toPublicUser } from '@/features/auth/utils/to-public-user';
import { consumeSellerLinkService } from '@/features/telegram/service/consume-seller-link.service';
import { signToken } from '@/shared/lib/jose';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Finishes a Telegram sign-in: the seller pressed Start on a one-time link, so the link proves who they are.
 * Creates the seller on first sign-in, then a session exactly like the template's (Redis session + JWT cookie).
 */
export async function telegramSignInService({ token }: TelegramSignInServiceParams): Promise<ServiceResult<AuthUserResponse>> {
  const identity = await consumeSellerLinkService({ token });
  if ('error' in identity.data) return { data: identity.data, status: identity.status };

  const { telegramUserId, chatId, firstName } = identity.data;
  const storedUser = await userRepository.upsertFromTelegram({ telegramUserId, telegramChatId: chatId, name: firstName || 'Seller' });
  if (!storedUser) throw new Error('Seller upsert returned no document');

  const user = toPublicUser(storedUser);
  const sessionId = randomBytes(32).toString('hex');
  await sessionRepository.save({ sessionId, user, createdAt: Date.now() }, SESSION_IDLE_TTL_SECONDS);

  const payload: AccessTokenPayload = { sessionId };
  await setAccessTokenCookie(await signToken(payload, SESSION_MAX_AGE_SECONDS));

  return { data: { user }, status: 200 };
}
