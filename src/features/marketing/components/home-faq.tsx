import { ChevronDown } from 'lucide-react';

import { HOME_FAQ } from '@/features/marketing/constants/home';

/** Common questions, each opening in place (native details, so it works without JavaScript and with a keyboard). */
export const HomeFaq = () => (
  <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
    <h2 className="text-center text-3xl font-extrabold tracking-tight">Questions sellers ask</h2>
    <div className="mt-8 flex flex-col gap-3">
      {HOME_FAQ.map((item) => (
        <details key={item.question} className="group rounded-2xl border border-border/80 bg-card shadow-card">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-bold">
            {item.question}
            <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
        </details>
      ))}
    </div>
  </section>
);
