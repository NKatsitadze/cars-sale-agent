import 'server-only';

import { linkRepository } from '@/features/telegram/repository/link';
import { type GetLinkStatusServiceParams, type TelegramLinkStatusResponse } from '@/features/telegram/types/telegram';
import { type ServiceResult } from '@/shared/types/common';

/**
 * What the website polls while the person is in Telegram. Only the status: never the phone number or Telegram ids.
 * An unknown or expired token is a normal answer (200 `expired`), not an error, so polling doesn't raise error reports.
 */
export async function getLinkStatusService({ token }: GetLinkStatusServiceParams): Promise<ServiceResult<TelegramLinkStatusResponse>> {
  const link = await linkRepository.find(token);
  return { data: { status: link?.status ?? 'expired' }, status: 200 };
}
