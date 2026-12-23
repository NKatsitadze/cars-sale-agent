import { Bot } from 'lucide-react';
import Link from 'next/link';

import { LogoMark } from '@/shared/components/brand/logo-mark';
import { APP_NAME } from '@/shared/constants/app';
import { HOME_ROUTE } from '@/shared/constants/routes';

/** A slim bar for buyers: the app's name, and a reminder that an AI assistant answers here for the seller. */
export const BuyerTopBar = () => (
  <header className="border-b border-border/70 bg-background/85 backdrop-blur-md">
    <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
      <Link href={HOME_ROUTE} className="flex items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <LogoMark className="size-7" />
        <span className="text-sm font-bold tracking-tight">{APP_NAME}</span>
      </Link>
      <span className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
        <Bot className="size-3.5" aria-hidden="true" /> AI assistant for the seller
      </span>
    </div>
  </header>
);
