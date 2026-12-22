import { type ReactNode } from 'react';

type ReviewSectionProps = { title: string; children: ReactNode };

/** One titled block on the review step. */
export const ReviewSection = ({ title, children }: ReviewSectionProps) => {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
      <div className="flex flex-col gap-1 text-sm">{children}</div>
    </section>
  );
};
