import { type ContentBlockParam, type MessageParam } from '@anthropic-ai/sdk/resources/messages';

import { type ChatMessage, type ChatView, type StoredConversation } from '@/features/chat/types/chat';

const texts = (content: string | ContentBlockParam[]) =>
  typeof content === 'string' ? [content] : content.flatMap((block) => (block.type === 'text' ? [block.text] : []));

/**
 * A buyer turn is [date note, the buyer's words, notes for the model only…], so the words are the second text block
 * (older turns stored as a plain string are the words). Tool results aren't bubbles.
 */
function toBubble({ role, content }: MessageParam): ChatMessage | null {
  if (role === 'system') return null;
  if (role === 'user') {
    if (typeof content !== 'string' && content.some((block) => block.type === 'tool_result')) return null;
    const blocks = texts(content);
    const text = blocks.length > 1 ? blocks[1] : blocks[0];
    return text ? { role: 'buyer', text } : null;
  }
  const text = texts(content).join('\n').trim();
  return text ? { role: 'agent', text } : null;
}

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
