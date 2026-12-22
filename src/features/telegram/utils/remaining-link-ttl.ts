import { TELEGRAM_LINK_TTL_SECONDS } from '@/features/telegram/constants/telegram';
import { type TelegramLink } from '@/features/telegram/types/telegram';

/** Seconds a link has left, so updating it never extends its life. At least 1. */
export function remainingLinkTtl(link: TelegramLink, now: number = Date.now()): number {
  const elapsed = Math.floor((now - link.createdAt) / 1_000);
  return Math.max(1, TELEGRAM_LINK_TTL_SECONDS - elapsed);
}
