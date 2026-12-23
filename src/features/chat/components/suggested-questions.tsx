'use client';

import { SUGGESTED_QUESTIONS } from '@/features/chat/constants/buyer-page';
import { useChatStore } from '@/features/chat/hooks/useChatStore';
import { cn } from '@/shared/lib/utils';

/** Starter questions under the greeting. A tap fills the message box (to edit or send); it never sends by itself. */
export const SuggestedQuestions = () => {
  const { setDraft } = useChatStore();

  return (
    <div className="flex flex-wrap gap-2 pl-1" aria-label="Suggested questions">
      {SUGGESTED_QUESTIONS.map((question) => (
        <button
          key={question}
          type="button"
          onClick={() => setDraft(question)}
          className={cn(
            'rounded-full border border-primary/25 bg-card px-3.5 py-2 text-sm font-medium text-accent-foreground transition-colors',
            'hover:border-primary/50 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
          )}
        >
          {question}
        </button>
      ))}
    </div>
  );
};
