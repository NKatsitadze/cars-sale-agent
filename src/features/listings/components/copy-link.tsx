'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';

type CopyLinkProps = { url: string };

const COPIED_MS = 2_000;

/** The buyer link with a one-tap copy, to paste into the seller's existing ad. */
export const CopyLink = ({ url }: CopyLinkProps) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Link copied');
      setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      toast.error('Could not copy. Select the link and copy it by hand.');
    }
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Input readOnly value={url} aria-label="Buyer link" className="font-mono text-sm" onFocus={(event) => event.target.select()} />
      <Button type="button" size="lg" className="h-11 shrink-0" onClick={() => void copy()}>
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? 'Copied' : 'Copy link'}
      </Button>
    </div>
  );
};
