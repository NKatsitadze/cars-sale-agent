'use client';

import { useEffect, useRef } from 'react';

import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { cn } from '@/shared/lib/utils';

const bubble = 'max-w-xs sm:max-w-sm whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm';

/** The conversation, newest at the bottom. The greeting is fixed text, not a model call. */
export const ChatMessages = () => {
  const { carName, messages, sending } = useChatStore();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, sending]);

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
      <p className={cn(bubble, 'self-start bg-muted')}>
        Hi! I can answer questions about this {carName} and take your offer. Ask in any language.
      </p>
      {messages.map((message, index) => (
        <p
          key={`${index}-${message.role}`}
          className={cn(bubble, message.role === 'buyer' ? 'self-end bg-primary text-primary-foreground' : 'self-start bg-muted')}
        >
          {message.text}
        </p>
      ))}
      {sending && <p className={cn(bubble, 'self-start bg-muted text-muted-foreground')}>Typing…</p>}
      <div ref={endRef} />
    </div>
  );
};
