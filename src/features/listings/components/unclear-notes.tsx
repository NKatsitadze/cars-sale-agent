'use client';

import { CircleHelp } from 'lucide-react';

import { useSellStore } from '@/features/listings/hooks/useSellStore';

/** What the AI wasn't sure about, so the seller can check those spots on the car. */
export const UnclearNotes = () => {
  const { unclear } = useSellStore();
  if (unclear.length === 0) return null;

  return (
    <aside className="flex gap-3 rounded-2xl border border-info/20 bg-info-soft p-4">
      <CircleHelp className="mt-0.5 size-5 shrink-0 text-info-foreground" aria-hidden />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-bold">Please check these on your car</p>
        <ul className="list-disc pl-4 text-sm text-muted-foreground">
          {unclear.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </aside>
  );
};
