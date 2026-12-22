'use client';

import { useFormContext } from 'react-hook-form';
import { toast } from 'sonner';

import { useSellStore } from '@/features/listings/hooks/useSellStore';
import { type ListingDraftResponse } from '@/features/listings/types/listing';
import { applyDraft } from '@/features/listings/utils/apply-draft';
import { toListingErrorMessage } from '@/features/listings/utils/to-listing-error-message';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { http } from '@/shared/lib/http';

/** Longest photo edge after shrinking: enough to see scratches, small enough to send 10 photos at once. */
const MAX_PHOTO_EDGE = 1_600;
const JPEG_QUALITY = 0.8;

/** Shrinks a photo in the browser before upload (also turns any format the browser can show into JPEG). */
async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PHOTO_UNREADABLE'))), 'image/jpeg', JPEG_QUALITY);
  });
}

/** Step 1: the AI reads the seller's listing text and photos into the form, then the seller checks it on step 2. */
export const useReadListing = () => {
  const form = useFormContext<CreateListingInputType>();
  const { setReading, setUnclear, setStep } = useSellStore();

  const readListing = async (text: string, files: File[]) => {
    setReading(true);
    try {
      const body = new FormData();
      body.append('text', text);
      for (const file of files) body.append('photos', await shrinkPhoto(file), 'photo.jpg');

      const { draft } = await http.post<ListingDraftResponse>('/listings/draft', body);
      form.reset({ ...form.getValues(), ...applyDraft(draft) });
      setUnclear(draft.unclear);
      setStep(1);
    } catch (error) {
      const message = toListingErrorMessage(error, "We couldn't read that listing. Try again, or fill in the details by hand.");
      if (message) toast.error(message);
    } finally {
      setReading(false);
    }
  };

  return { readListing };
};
