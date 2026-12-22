import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';

type UnansweredQuestionsProps = { questions: string[] };

/** What buyers asked that the listing didn't answer: the agent told them to check at the viewing. */
export const UnansweredQuestions = ({ questions }: UnansweredQuestionsProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Questions your listing didn&apos;t answer</CardTitle>
        <CardDescription>Buyers were told to check these at the viewing. Adding the answers will come with editing your car.</CardDescription>
      </CardHeader>
      <CardContent>
        {questions.length === 0 ? (
          <p className="text-sm text-muted-foreground">None so far.</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm">{questions.map((question) => <li key={question}>• {question}</li>)}</ul>
        )}
      </CardContent>
    </Card>
  );
};
