import { HOME_STEPS } from '@/features/marketing/constants/home';

/** How it works, in three numbered steps joined by a line on wide screens. */
export const HomeSteps = () => (
  <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-card">
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <p className="text-sm font-bold tracking-wide text-primary uppercase">How it works</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Three steps, then you only take real calls</h2>
      <ol className="relative mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
        <span className="absolute top-6 right-1/3 left-6 hidden h-px bg-border md:block" aria-hidden="true" />
        {HOME_STEPS.map((step, index) => (
          <li key={step.title} className="relative flex flex-col gap-3">
            <span className="relative flex size-12 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground shadow-sm">
              {index + 1}
            </span>
            <h3 className="text-lg font-bold">{step.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
