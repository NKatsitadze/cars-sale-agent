import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { HomeFaq } from '@/features/marketing/components/home-faq';
import { HomeHero } from '@/features/marketing/components/home-hero';
import { HomePoints } from '@/features/marketing/components/home-points';
import { HomeSteps } from '@/features/marketing/components/home-steps';
import { BUYER_POINTS, HOME_VALUES } from '@/features/marketing/constants/home';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { Button } from '@/shared/components/ui/button';
import { SELL_ROUTE } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/utils';

/** The landing page for private sellers: the promise, how it works, why buyers trust it, and where to start. */
export const HomePage = () => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main className="flex-1">
      <HomeHero />

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20" aria-label="Why sellers use it">
        <HomePoints points={HOME_VALUES} className="md:grid-cols-3" />
      </section>

      <HomeSteps />

      <section className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="text-sm font-bold tracking-wide text-primary uppercase">Fair to buyers, too</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Buyers know what they’re getting</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Honest answers and clear rules bring calmer, more serious buyers. That’s better for you at the viewing.
          </p>
        </div>
        <HomePoints points={BUYER_POINTS} className="sm:grid-cols-2 lg:col-span-3" />
      </section>

      <div className="border-t border-border">
        <HomeFaq />
      </div>

      <section className="px-4 pb-16 sm:px-6 sm:pb-20">
        <div
          className={cn(
            'mx-auto flex max-w-6xl flex-col items-center gap-5 rounded-3xl bg-linear-to-br',
            'from-primary to-accent-foreground px-6 py-12 text-center text-primary-foreground shadow-float sm:py-16',
          )}
        >
          <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Ready to sell without the calls?</h2>
          <p className="max-w-lg text-primary-foreground/85">Set it up once. The assistant takes it from there, and you decide on every deal.</p>
          <Button size="lg" asChild className="bg-card text-accent-foreground hover:bg-accent">
            <Link href={SELL_ROUTE}>
              Sell your car <ArrowRight className="size-5" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);
