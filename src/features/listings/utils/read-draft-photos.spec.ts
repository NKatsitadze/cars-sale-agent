import { describe, expect, it } from 'vitest';

import { readDraftPhotos } from './read-draft-photos';

const JPEG = [0xff, 0xd8, 0xff, 0xe0];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a];
const WEBP = [...'RIFF'].map((c) => c.charCodeAt(0)).concat([0, 0, 0, 0], [...'WEBP'].map((c) => c.charCodeAt(0)));
const file = (bytes: number[], type: string, size = bytes.length) =>
  new File([new Uint8Array(size).map((_, i) => bytes[i] ?? 0)], 'photo', { type });

describe('readDraftPhotos', () => {
  it('reads real JPEG, PNG and WebP files as base64', async () => {
    const result = await readDraftPhotos([file(JPEG, 'image/jpeg'), file(PNG, 'image/png'), file(WEBP, 'image/webp')]);

    expect(result).toEqual({
      photos: [
        { mediaType: 'image/jpeg', data: Buffer.from(JPEG).toString('base64') },
        { mediaType: 'image/png', data: Buffer.from(PNG).toString('base64') },
        { mediaType: 'image/webp', data: Buffer.from(WEBP).toString('base64') },
      ],
    });
  });

  it('accepts no photos', async () => {
    await expect(readDraftPhotos([])).resolves.toEqual({ photos: [] });
  });

  it.each([
    { name: 'a GIF', files: [file([0x47, 0x49, 0x46], 'image/gif')] },
    { name: 'a PNG labelled as JPEG', files: [file(PNG, 'image/jpeg')] },
    { name: 'text labelled as WebP', files: [file([...'hello world!'].map((c) => c.charCodeAt(0)), 'image/webp')] },
  ])('refuses $name', async ({ files }) => {
    await expect(readDraftPhotos(files)).resolves.toEqual({ error: 'UNSUPPORTED_PHOTO' });
  });

  it('refuses more than 10 photos', async () => {
    await expect(readDraftPhotos(Array.from({ length: 11 }, () => file(JPEG, 'image/jpeg')))).resolves.toEqual({ error: 'TOO_MANY_PHOTOS' });
  });

  it.each([
    { name: 'one photo over 800 KB', files: [file(JPEG, 'image/jpeg', 800_001)] },
    { name: 'over 4 MB in total', files: Array.from({ length: 6 }, () => file(JPEG, 'image/jpeg', 700_000)) },
  ])('refuses $name', async ({ files }) => {
    await expect(readDraftPhotos(files)).resolves.toEqual({ error: 'PHOTO_TOO_LARGE' });
  });
});
