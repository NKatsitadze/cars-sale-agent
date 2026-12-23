'use client';

import { useEffect, useRef } from 'react';

import { SuggestedQuestions } from '@/features/chat/components/suggested-questions';
import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { cn } from '@/shared/lib/utils';

const bubble = 'max-w-xs whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-sm';
const agentBubble = cn(bubble, 'self-start rounded-bl-md border border-border/80 bg-card text-foreground shadow-xs');
const buyerBubble = cn(bubble, 'self-end rounded-br-md bg-primary text-primary-foreground');

/** The conversation, newest at the bottom. The greeting is fixed text, not a model call. */
export const ChatMessages = () => {
  const { carName, messages, sending, loaded, closed } = useChatStore();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, sending]);

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-muted/60 p-4" aria-live="polite">
      <p className={agentBubble}>Hi! I can answer questions about this {carName} and take your offer. Ask in any language.</p>
      {loaded && !closed && messages.length === 0 && <SuggestedQuestions />}
      {messages.map((message, index) => (
        <p key={`${index}-${message.role}`} className={message.role === 'buyer' ? buyerBubble : agentBubble}>
          {message.text}
        </p>
      ))}
      {sending && (
        <p className={cn(agentBubble, 'typing-dots flex items-center gap-1 py-3.5')} role="status" aria-label="The assistant is typing">
          <span className="size-1.5 rounded-full bg-muted-foreground" />
          <span className="size-1.5 rounded-full bg-muted-foreground" />
          <span className="size-1.5 rounded-full bg-muted-foreground" />
        </p>
      )}
      <div ref={endRef} />
    </div>
  );
};
