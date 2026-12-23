import { type ReactNode } from 'react';

type DashboardShellProps = {
  children: ReactNode;
};

/** Seller pages: one centred column under the header. Two destinations don't need a sidebar. */
export const DashboardShell = ({ children }: DashboardShellProps) => (
  <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-10">{children}</main>
);
