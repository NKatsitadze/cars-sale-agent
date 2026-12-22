import {
  DRAFT_PHOTO_TYPES,
  MAX_DRAFT_PHOTO_BYTES,
  MAX_DRAFT_PHOTOS,
  MAX_DRAFT_TOTAL_BYTES,
} from '@/features/listings/constants/listings';
import { type DraftPhoto } from '@/features/listings/types/listing';

type ReadDraftPhotosResult = { photos: DraftPhoto[] } | { error: 'TOO_MANY_PHOTOS' | 'PHOTO_TOO_LARGE' | 'UNSUPPORTED_PHOTO' };

/** The first bytes each allowed type must start with, so a renamed or fake file is refused. */
function matchesType(bytes: Uint8Array, type: DraftPhoto['mediaType']): boolean {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (type === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === 'image/png') return ascii(1, 4) === 'PNG' && bytes[0] === 0x89;
  return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
}

const isAllowedType = (type: string): type is DraftPhoto['mediaType'] => (DRAFT_PHOTO_TYPES as readonly string[]).includes(type);

/** Checks count, size and real file type, then reads the photos into memory as base64. Nothing is written anywhere. */
export async function readDraftPhotos(files: File[]): Promise<ReadDraftPhotosResult> {
  if (files.length > MAX_DRAFT_PHOTOS) return { error: 'TOO_MANY_PHOTOS' };
  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total > MAX_DRAFT_TOTAL_BYTES || files.some((file) => file.size > MAX_DRAFT_PHOTO_BYTES)) return { error: 'PHOTO_TOO_LARGE' };

  const photos: DraftPhoto[] = [];
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isAllowedType(file.type) || !matchesType(bytes, file.type)) return { error: 'UNSUPPORTED_PHOTO' };
    photos.push({ mediaType: file.type, data: Buffer.from(bytes).toString('base64') });
  }
  return { photos };
}
