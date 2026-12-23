'use client';

import { ArrowUp } from 'lucide-react';
import { type FormEvent, type KeyboardEvent } from 'react';

import { CHAT_OPEN_LABEL } from '@/features/chat/constants/buyer-page';
import { MAX_BUYER_MESSAGE_CHARS } from '@/features/chat/constants/chat';
import { useSendMessage } from '@/features/chat/hooks/use-send-message';
import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { Button } from '@/shared/components/ui/button';
import { Textarea } from '@/shared/components/ui/textarea';

/** Message box: Enter sends, Shift+Enter adds a line. Disabled while the agent answers or once the chat is closed. */
export const ChatComposer = () => {
  const { sending, ended, closed, loaded, draft, setDraft } = useChatStore();
  const { sendMessage } = useSendMessage();
  const disabled = !loaded || ended || closed;

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const message = draft.trim();
    if (!message || sending || disabled) return;
    setDraft('');
    void sendMessage(message);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) submit(event);
  };

  return (
    <form onSubmit={submit} className="flex items-end gap-2 border-t border-border bg-card p-3">
      <Textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        maxLength={MAX_BUYER_MESSAGE_CHARS}
        rows={1}
        disabled={disabled}
        placeholder={disabled && loaded ? 'This chat is closed' : CHAT_OPEN_LABEL}
        aria-label="Your message"
        className="max-h-32 min-h-11 resize-none rounded-3xl bg-muted/60 px-4 py-3 focus-visible:bg-card"
      />
      <Button
        type="submit"
        size="icon"
        className="size-11 shrink-0 rounded-full"
        disabled={disabled || sending || !draft.trim()}
        aria-label="Send"
      >
        <ArrowUp className="size-5" />
      </Button>
    </form>
  );
};
