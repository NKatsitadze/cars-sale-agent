'use client';

import { PencilLine, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { PhotoDropzone } from '@/features/listings/components/photo-dropzone';
import { MAX_DRAFT_PHOTOS, MAX_LISTING_TEXT_LENGTH } from '@/features/listings/constants/listings';
import { useReadListing } from '@/features/listings/hooks/use-read-listing';
import { useSellStore } from '@/features/listings/hooks/useSellStore';
import { SectionCard } from '@/shared/components/display/section-card';
import { Button } from '@/shared/components/ui/button';
import { Field, FieldLabel } from '@/shared/components/ui/field';
import { Spinner } from '@/shared/components/ui/spinner';
import { Textarea } from '@/shared/components/ui/textarea';
import { cn } from '@/shared/lib/utils';

/** Step 1: paste the listing and add photos; the AI fills in a draft. Photos are only read, never stored. */
export const StepListing = () => {
  const { reading, setStep } = useSellStore();
  const { readListing } = useReadListing();
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const tooMany = files.length > MAX_DRAFT_PHOTOS;
  const empty = !text.trim() && files.length === 0;

  return (
    <div className="flex flex-col gap-4">
      <SectionCard title="Start from your ad" icon={Sparkles} hint="We fill in the details for you to check. Photos are only read, never stored.">
        <div className="flex flex-col gap-5">
          <Field>
            <FieldLabel htmlFor="listing-text">Your listing text</FieldLabel>
            <Textarea id="listing-text" rows={6} maxLength={MAX_LISTING_TEXT_LENGTH} value={text} onChange={(event) => setText(event.target.value)}
              placeholder="Toyota Prius 2015, 180,000 km, automatic, hybrid. New tyres. Small scratch on the rear bumper…" />
          </Field>
          <PhotoDropzone files={files} onChange={setFiles} disabled={reading} />
          {tooMany && <p className="text-sm font-medium text-destructive" role="alert">Choose at most {MAX_DRAFT_PHOTOS} photos.</p>}
          <Button type="button" size="lg" disabled={reading || tooMany || empty} onClick={() => void readListing(text, files)}>
            {reading ? <Spinner className="size-4" /> : <Sparkles className="size-5" />}
            {reading ? 'Reading your listing…' : 'Read my listing'}
          </Button>
          {empty && !reading && <p className="-mt-2 text-center text-sm text-muted-foreground">Paste some text or add a photo to start.</p>}
        </div>
      </SectionCard>

      <button
        type="button"
        disabled={reading}
        onClick={() => setStep(1)}
        className={cn(
          'flex items-center gap-4 rounded-2xl border border-border/80',
          'bg-card p-5 text-left shadow-card transition-colors hover:border-primary/40 disabled:opacity-60',
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <PencilLine className="size-5" aria-hidden="true" />
        </span>
        <span className="flex flex-col">
          <span className="font-bold">Fill in by hand instead</span>
          <span className="text-sm text-muted-foreground">No ad yet? Type the details yourself.</span>
        </span>
      </button>
    </div>
  );
};
