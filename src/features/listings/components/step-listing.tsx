'use client';

import { useState } from 'react';

import { MAX_DRAFT_PHOTOS, MAX_LISTING_TEXT_LENGTH } from '@/features/listings/constants/listings';
import { useReadListing } from '@/features/listings/hooks/use-read-listing';
import { useSellStore } from '@/features/listings/hooks/useSellStore';
import { Button } from '@/shared/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/shared/components/ui/field';
import { Input } from '@/shared/components/ui/input';
import { Spinner } from '@/shared/components/ui/spinner';
import { Textarea } from '@/shared/components/ui/textarea';

/** Step 1: paste the listing and add photos; the AI fills in a draft. Photos are only read, never stored. */
export const StepListing = () => {
  const { reading, setStep } = useSellStore();
  const { readListing } = useReadListing();
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const tooMany = files.length > MAX_DRAFT_PHOTOS;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Start from your listing</h2>
        <p className="text-muted-foreground">
          Paste your ad and add a few photos. We fill in the details for you to check. Photos are only read, never stored.
        </p>
      </div>

      <Field>
        <FieldLabel htmlFor="listing-text">Your listing text</FieldLabel>
        <Textarea id="listing-text" rows={7} maxLength={MAX_LISTING_TEXT_LENGTH} value={text} onChange={(event) => setText(event.target.value)}
          placeholder="Toyota Prius 2015, 180,000 km, automatic, hybrid. New tyres. Small scratch on the rear bumper…" />
      </Field>

      <Field data-invalid={tooMany}>
        <FieldLabel htmlFor="listing-photos">Photos (up to {MAX_DRAFT_PHOTOS})</FieldLabel>
        <Input id="listing-photos" type="file" accept="image/*" multiple onChange={(event) => setFiles(Array.from(event.target.files ?? []))} />
        <FieldDescription>{tooMany ? `Choose at most ${MAX_DRAFT_PHOTOS} photos.` : 'Include close-ups of any scratches or dents.'}</FieldDescription>
      </Field>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" size="lg" className="h-12 font-semibold" disabled={reading || tooMany || (!text.trim() && files.length === 0)}
          onClick={() => void readListing(text, files)}>
          {reading && <Spinner className="size-4" />}
          {reading ? 'Reading your listing…' : 'Read my listing'}
        </Button>
        <Button type="button" size="lg" variant="ghost" className="h-12" disabled={reading} onClick={() => setStep(1)}>
          Fill in by hand instead
        </Button>
      </div>
    </div>
  );
};
