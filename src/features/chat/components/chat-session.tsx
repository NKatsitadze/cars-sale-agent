'use client';

import { useLoadChat } from '@/features/chat/hooks/use-load-chat';
import { useVerificationPolling } from '@/features/chat/hooks/use-verification-polling';

type ChatSessionProps = { slug: string; carName: string; closed: boolean; smsEnabled: boolean };

/**
 * Loads this device's chat and runs the phone-check polling, once per page. The chat panel itself only reads the store,
 * so it can sit in the desktop column or in the phone sheet (and the sheet can close) without reloading anything.
 */
export const ChatSession = (props: ChatSessionProps) => {
  useLoadChat(props);
  useVerificationPolling();
  return null;
};
