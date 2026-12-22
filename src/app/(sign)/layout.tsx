import { redirect } from 'next/navigation';
import { type ReactNode } from 'react';

import { getSession } from '@/features/auth/service/get-session.service';
import { SIGN_IN_ROUTE } from '@/shared/constants/routes';

/** Printable pages: signed-in only, and no header or sidebar, so the page prints cleanly. */
export default async function SignLayout({ children }: { children: ReactNode }) {
  if (!(await getSession())) redirect(SIGN_IN_ROUTE);
  return children;
}
