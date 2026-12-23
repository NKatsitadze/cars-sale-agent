import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { HeroMockup } from '@/features/marketing/components/hero-mockup';
import { HERO } from '@/features/marketing/constants/home';
import { Button } from '@/shared/components/ui/button';
import { SELL_ROUTE } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/utils';

/** The first screen: the promise, the way in, and a picture of the product at work. */
export const HomeHero = () => (
  <section className="relative overflow-hidden">
    <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-linear-to-b from-brand-soft/70 to-transparent" aria-hidden="true" />
    <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 sm:pt-20 lg:grid-cols-12 lg:gap-12 lg:pb-24">
      <div className="flex flex-col items-start lg:col-span-7">
        <span
          className={cn(
            'animate-rise inline-flex items-center gap-2 rounded-full border border-primary/20',
            'bg-card px-3 py-1 text-xs font-bold tracking-wide text-accent-foreground uppercase',
          )}
        >
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          {HERO.eyebrow}
        </span>
        <h1 className="animate-rise animate-rise-1 mt-5 text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl xl:text-6xl">
          {HERO.title}
        </h1>
        <p className="animate-rise animate-rise-2 mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">{HERO.subtitle}</p>
        <div className="animate-rise animate-rise-3 mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button size="lg" asChild>
            <Link href={SELL_ROUTE}>
              Sell your car <ArrowRight className="size-5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href="#how-it-works">See how it works</a>
          </Button>
        </div>
        <p className="animate-rise animate-rise-4 mt-4 text-sm text-muted-foreground">{HERO.note}</p>
      </div>
      <div className="animate-rise animate-rise-2 lg:col-span-5">
        <HeroMockup />
      </div>
    </div>
  </section>
);
