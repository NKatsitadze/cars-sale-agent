'use client';

import { Copy } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';

type CopyLinkProps = { url: string };

/** The buyer link with a one-tap copy, to paste into the seller's existing ad. */
export const CopyLink = ({ url }: CopyLinkProps) => {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy. Select the link and copy it by hand.');
    }
  };

  return (
    <div className="flex gap-2">
      <Input readOnly value={url} aria-label="Buyer link" className="font-mono" onFocus={(event) => event.target.select()} />
      <Button type="button" onClick={() => void copy()}>
        <Copy className="size-4" /> Copy
      </Button>
    </div>
  );
};
