'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';

import { useAuthStore } from '@/features/auth/hooks/useAuthStore';
import { LogoMark } from '@/shared/components/brand/logo-mark';
import { UserMenu } from '@/shared/components/layout/user-menu';
import { Button } from '@/shared/components/ui/button';
import { APP_NAME } from '@/shared/constants/app';
import { DEFAULT_AUTHENTICATED_ROUTE, HOME_ROUTE, SELL_ROUTE, SIGN_IN_ROUTE } from '@/shared/constants/routes';

export const Header = () => {
  const { user } = useAuthStore();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href={HOME_ROUTE} className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <LogoMark />
          <span className="text-base font-bold tracking-tight whitespace-nowrap text-foreground max-sm:sr-only">{APP_NAME}</span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Main">
          {user ? (
            <>
              <Button variant="ghost" size="sm" asChild className="font-semibold text-muted-foreground hover:text-foreground">
                <Link href={DEFAULT_AUTHENTICATED_ROUTE}>My cars</Link>
              </Button>
              <Button size="sm" asChild className="font-semibold max-sm:hidden">
                <Link href={SELL_ROUTE}>
                  <Plus className="size-4" />
                  Sell a car
                </Link>
              </Button>
              <UserMenu />
            </>
          ) : (
            <Button variant="outline" size="sm" asChild className="font-semibold">
              <Link href={SIGN_IN_ROUTE}>Sign in</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
};
