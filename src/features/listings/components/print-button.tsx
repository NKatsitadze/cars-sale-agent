'use client';

import { Printer } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';

/** Opens the browser's print dialog (also "Save as PDF"). Hidden on the printed page itself. */
export const PrintButton = () => {
  return (
    <Button type="button" size="lg" className="print:hidden" onClick={() => window.print()}>
      <Printer className="size-4" /> Print the sign
    </Button>
  );
};
