import Link from 'next/link';

import { LogoMark } from '@/shared/components/brand/logo-mark';
import { APP_NAME, SOURCE_URL } from '@/shared/constants/app';
import { PRIVACY_ROUTE } from '@/shared/constants/routes';

export const Footer = () => (
  <footer className="border-t border-border bg-card">
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
      <div className="flex items-center gap-2">
        <LogoMark className="size-6" />
        <span className="font-semibold text-foreground">{APP_NAME}</span>
      </div>
      <nav className="flex items-center gap-6" aria-label="Footer">
        <Link href={PRIVACY_ROUTE} className="hover:text-foreground">
          Privacy and how it works
        </Link>
        <a href={SOURCE_URL} className="hover:text-foreground" target="_blank" rel="noreferrer">
          Source on GitHub
        </a>
      </nav>
    </div>
  </footer>
);
