import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from '@/features/marketing/constants/privacy';
import { SectionCard } from '@/shared/components/display/section-card';
import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';
import { HOME_ROUTE } from '@/shared/constants/routes';

/** How the app handles buyers' and sellers' data, in plain words. */
export const PrivacyPage = () => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-2 flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Privacy and how the assistant works</h1>
        <p className="text-sm text-muted-foreground">Last updated {PRIVACY_UPDATED}</p>
      </div>
      {PRIVACY_SECTIONS.map((section) => (
        <SectionCard key={section.title} title={section.title}>
          <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-muted-foreground marker:text-primary">
            {section.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </SectionCard>
      ))}
      <Link href={HOME_ROUTE} className="mt-2 flex w-fit items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to the home page
      </Link>
    </main>
    <Footer />
  </div>
);
