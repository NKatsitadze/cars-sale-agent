import { SIGN_IN_STEPS } from '@/features/auth/constants/sign-in';

/** What happens after "Continue with Telegram", so the jump to another app isn't a surprise. */
export const SignInSteps = () => (
  <section className="animate-rise animate-rise-1 rounded-3xl bg-accent p-6 sm:p-8">
    <h2 className="text-lg font-bold">What happens next</h2>
    <ol className="mt-5 flex flex-col gap-5">
      {SIGN_IN_STEPS.map((step, index) => (
        <li key={step.title} className="flex gap-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-sm font-extrabold text-primary shadow-xs">
            {index + 1}
          </span>
          <div className="flex flex-col gap-0.5 pt-1">
            <h3 className="font-bold">{step.title}</h3>
            <p className="text-sm text-muted-foreground">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);
