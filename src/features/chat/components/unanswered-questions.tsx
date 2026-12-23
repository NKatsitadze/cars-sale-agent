import { MessageCircleQuestion } from 'lucide-react';

import { SectionCard } from '@/shared/components/display/section-card';

type UnansweredQuestionsProps = { questions: string[] };

/** What buyers asked that the listing didn't answer: the agent told them to check at the viewing. */
export const UnansweredQuestions = ({ questions }: UnansweredQuestionsProps) => (
  <SectionCard
    title="Questions your listing didn't answer"
    icon={MessageCircleQuestion}
    hint="Buyers were told to check these at the viewing. Adding the answers will come with editing your car."
  >
    {questions.length === 0 ? (
      <p className="rounded-xl bg-muted/70 p-4 text-sm text-muted-foreground">None so far. Good: your listing covers what buyers ask.</p>
    ) : (
      <ul className="flex flex-col gap-2">
        {questions.map((question) => (
          <li key={question} className="rounded-xl bg-warning-soft px-4 py-2.5 text-sm">“{question}”</li>
        ))}
      </ul>
    )}
  </SectionCard>
);
