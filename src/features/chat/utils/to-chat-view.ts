import { type ChatView, type StoredConversation } from '@/features/chat/types/chat';
import { toBubble } from '@/features/chat/utils/to-bubble';

/** What the buyer's page shows: chat bubbles and flags, never tool calls, thinking or tool results. */
export function toChatView(conversation: StoredConversation | null): ChatView {
  if (!conversation) return { messages: [], verified: false, verificationRequested: false, dealStatus: null, ended: false };
  return {
    messages: conversation.messages.map(toBubble).filter((message) => message !== null),
    verified: conversation.buyer !== null,
    verificationRequested: conversation.verificationRequested,
    dealStatus: conversation.dealStatus,
    ended: conversation.status === 'ended',
  };
}
