import { MessageCircleQuestion } from 'lucide-react';
import Link from 'next/link';

import { SectionCard } from '@/shared/components/display/section-card';
import { Button } from '@/shared/components/ui/button';

/** `listingId` is null for a sold car, which can't be edited any more. */
type UnansweredQuestionsProps = { questions: string[]; listingId: string | null };

/** What buyers asked that the listing didn't answer: the agent told them to check at the viewing. */
export const UnansweredQuestions = ({ questions, listingId }: UnansweredQuestionsProps) => (
  <SectionCard
    title="Questions your listing didn't answer"
    icon={MessageCircleQuestion}
    hint="Buyers were told to check these at the viewing. Add an answer, and the agent gives it to the next buyer."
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
    {listingId && questions.length > 0 && (
      <Button asChild className="mt-4">
        <Link href={`/dashboard/listings/${listingId}/edit#answers`}>Add answers</Link>
      </Button>
    )}
  </SectionCard>
);
