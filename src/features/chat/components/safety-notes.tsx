import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';

import { SAFETY_NOTES } from '@/features/chat/constants/buyer-page';
import { PRIVACY_ROUTE } from '@/shared/constants/routes';

/** Shown on every buyer page: unchecked facts, and no payments before the viewing. */
export const SafetyNotes = () => (
  <section className="flex gap-3 rounded-2xl border border-info/20 bg-info-soft p-5">
    <ShieldCheck className="mt-0.5 size-5 shrink-0 text-info-foreground" aria-hidden="true" />
    <div className="flex flex-col gap-2 text-sm">
      <h2 className="font-bold">Buy safely</h2>
      <ul className="flex flex-col gap-1.5 text-muted-foreground">
        {SAFETY_NOTES.map((note) => <li key={note}>{note}</li>)}
      </ul>
      <Link href={PRIVACY_ROUTE} className="w-fit font-semibold text-info-foreground underline-offset-4 hover:underline">
        How your data is handled
      </Link>
    </div>
  </section>
);
