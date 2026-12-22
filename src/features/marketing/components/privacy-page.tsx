import Link from 'next/link';

import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from '@/features/marketing/constants/privacy';

/** How the app handles buyers' and sellers' data, in plain words. */
export const PrivacyPage = () => {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Privacy and how the assistant works</h1>
        <p className="text-sm text-muted-foreground">Last updated {PRIVACY_UPDATED}</p>
      </div>
      {PRIVACY_SECTIONS.map((section) => (
        <section key={section.title} className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{section.title}</h2>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-base">
            {section.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </section>
      ))}
      <Link href="/" className="text-sm font-medium text-primary underline-offset-4 hover:underline">Back to the home page</Link>
    </main>
  );
};
