'use client';

import { ImagePlus, X } from 'lucide-react';
import Image from 'next/image';
import { type DragEvent, useEffect, useMemo, useState } from 'react';

import { MAX_DRAFT_PHOTOS } from '@/features/listings/constants/listings';
import { cn } from '@/shared/lib/utils';

type PhotoDropzoneProps = { files: File[]; onChange: (files: File[]) => void; disabled?: boolean };

/** Drop photos or tap to choose them; thumbnails with a remove button. Photos stay in the browser until they're read. */
export const PhotoDropzone = ({ files, onChange, disabled }: PhotoDropzoneProps) => {
  const [dragging, setDragging] = useState(false);
  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files]);
  useEffect(() => () => previews.forEach((preview) => URL.revokeObjectURL(preview.url)), [previews]);

  const add = (picked: FileList | null) => {
    const images = Array.from(picked ?? []).filter((file) => file.type.startsWith('image/'));
    onChange([...files, ...images]);
  };
  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) add(event.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-3">
      <label
        htmlFor="listing-photos"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors',
          dragging ? 'border-primary bg-accent' : 'border-input bg-card hover:border-primary/50 hover:bg-accent/50',
          disabled && 'pointer-events-none opacity-60',
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
          <ImagePlus className="size-6" aria-hidden="true" />
        </span>
        <span className="font-semibold">Add photos</span>
        <span className="text-sm text-muted-foreground">Drop them here or tap to choose, up to {MAX_DRAFT_PHOTOS}. Include close-ups of any damage.</span>
      </label>
      <input
        id="listing-photos"
        type="file"
        accept="image/*"
        multiple
        disabled={disabled}
        aria-label={`Photos (up to ${MAX_DRAFT_PHOTOS})`}
        className="sr-only"
        onChange={(event) => {
          add(event.target.files);
          event.target.value = '';
        }}
      />
      {previews.length > 0 && (
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5" aria-label="Chosen photos">
          {previews.map((preview, index) => (
            <li key={preview.url} className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
              <Image src={preview.url} alt={`Photo ${index + 1}`} fill unoptimized className="object-cover" />
              <button
                type="button"
                onClick={() => onChange(files.filter((file) => file !== preview.file))}
                aria-label={`Remove photo ${index + 1}`}
                className="absolute top-1 right-1 flex size-7 items-center justify-center rounded-full bg-foreground/70 text-background hover:bg-foreground"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
