import { type MessageParam } from '@anthropic-ai/sdk/resources/messages';
import { describe, expect, it } from 'vitest';

import { type StoredConversation } from '@/features/chat/types/chat';

import { toChatView } from './to-chat-view';

const conversation = (messages: MessageParam[], extra: Partial<StoredConversation> = {}) =>
  ({ messages, buyer: null, verificationRequested: false, dealStatus: null, status: 'open', ...extra }) as StoredConversation;

describe('toChatView', () => {
  it('shows only what the buyer wrote and what the agent said', () => {
    const view = toChatView(conversation([
      { role: 'user', content: [{ type: 'text', text: '(Message sent on Monday.)' }, { type: 'text', text: 'Is it automatic?' }] },
      { role: 'assistant', content: [{ type: 'thinking', thinking: '', signature: 'sig' }, { type: 'text', text: 'Yes, automatic.' }] },
      { role: 'user', content: 'Would you take 8000?' },
      { role: 'assistant', content: [{ type: 'text', text: 'Let me check.' }, { type: 'tool_use', id: 't1', name: 'make_offer', input: { amount: 8000 } }] },
      { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: '{"result":"price_holds"}' }] },
      { role: 'assistant', content: [{ type: 'text', text: 'The price stays 10,000 USD.' }] },
      { role: 'system', content: 'operator note' },
    ]));

    expect(view.messages).toEqual([
      { role: 'buyer', text: 'Is it automatic?' },
      { role: 'agent', text: 'Yes, automatic.' },
      { role: 'buyer', text: 'Would you take 8000?' },
      { role: 'agent', text: 'Let me check.' },
      { role: 'agent', text: 'The price stays 10,000 USD.' },
    ]);
    expect(JSON.stringify(view)).not.toContain('price_holds');
  });

  it("shows the buyer's own words, not the notes for the model around them", () => {
    const view = toChatView(conversation([
      { role: 'user', content: [{ type: 'text', text: '(Message sent on Monday.)' }, { type: 'text', text: '✅ Verified' }, { type: 'text', text: '(Note from the page…)' }] },
    ]));

    expect(view.messages).toEqual([{ role: 'buyer', text: '✅ Verified' }]);
  });

  it('maps the flags', () => {
    const view = toChatView(conversation([], { buyer: {} as StoredConversation['buyer'], verificationRequested: true, dealStatus: 'sent', status: 'ended' }));

    expect(view).toEqual({ messages: [], verified: true, verificationRequested: true, dealStatus: 'sent', ended: true });
  });

  it('is an empty chat before the first message', () => {
    expect(toChatView(null)).toEqual({ messages: [], verified: false, verificationRequested: false, dealStatus: null, ended: false });
  });
});
