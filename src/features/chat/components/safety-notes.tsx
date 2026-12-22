import Link from 'next/link';

import { SAFETY_NOTES } from '@/features/chat/constants/buyer-page';

/** Shown on every buyer page: unchecked facts, and no payments before the viewing. */
export const SafetyNotes = () => {
  return (
    <ul className="flex flex-col gap-1 rounded-lg border border-border p-4 text-sm text-muted-foreground">
      {SAFETY_NOTES.map((note) => <li key={note}>{note}</li>)}
      <li>
        <Link href="/privacy" className="font-medium text-primary underline-offset-4 hover:underline">How your data is handled</Link>
      </li>
    </ul>
  );
};
