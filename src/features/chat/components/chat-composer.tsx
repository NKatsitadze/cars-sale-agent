'use client';

import { SendHorizontal } from 'lucide-react';
import { type FormEvent, type KeyboardEvent, useState } from 'react';

import { MAX_BUYER_MESSAGE_CHARS } from '@/features/chat/constants/chat';
import { useSendMessage } from '@/features/chat/hooks/use-send-message';
import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { Button } from '@/shared/components/ui/button';
import { Textarea } from '@/shared/components/ui/textarea';

/** Message box: Enter sends, Shift+Enter adds a line. Disabled while the agent answers or once the chat is closed. */
export const ChatComposer = () => {
  const { sending, ended, closed, loaded } = useChatStore();
  const { sendMessage } = useSendMessage();
  const [text, setText] = useState('');
  const disabled = !loaded || ended || closed;

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const message = text.trim();
    if (!message || sending || disabled) return;
    setText('');
    void sendMessage(message);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) submit(event);
  };

  return (
    <form onSubmit={submit} className="flex items-end gap-2 border-t border-border p-3">
      <Textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        maxLength={MAX_BUYER_MESSAGE_CHARS}
        rows={1}
        disabled={disabled}
        placeholder={disabled && loaded ? 'This chat is closed' : 'Ask a question or make an offer'}
        aria-label="Your message"
        className="max-h-32 min-h-11 resize-none"
      />
      <Button type="submit" size="icon" className="size-11 shrink-0" disabled={disabled || sending || !text.trim()} aria-label="Send">
        <SendHorizontal />
      </Button>
    </form>
  );
};
