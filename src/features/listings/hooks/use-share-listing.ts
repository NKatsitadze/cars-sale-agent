'use client';

import { type RefObject, useSyncExternalStore } from 'react';
import { toast } from 'sonner';

/** QR downloads are drawn at this size, big enough to print. */
const QR_PNG_SIZE = 1_024;
const QR_PADDING = 64;

/** Whether the browser has a share sheet never changes while the page is open. */
const subscribeNever = () => () => undefined;
const browserCanShare = () => typeof navigator.share === 'function';

type ShareListingParams = { url: string; title: string; qrRef: RefObject<HTMLDivElement | null> };

/**
 * Share actions for a car's link: the phone's own share sheet (where the browser has one), and the QR code as a PNG.
 * `canShare` is false on the server, so the server render and hydration agree.
 */
export const useShareListing = ({ url, title, qrRef }: ShareListingParams) => {
  const canShare = useSyncExternalStore(subscribeNever, browserCanShare, () => false);

  const share = async () => {
    try {
      await navigator.share({ title, text: `${title}: questions or offers? My assistant answers 24/7.`, url });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      toast.error('Could not open sharing. Copy the link instead.');
    }
  };

  const downloadQr = async () => {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return;
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = QR_PNG_SIZE + QR_PADDING * 2;
    canvas.height = canvas.width;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, QR_PADDING, QR_PADDING, QR_PNG_SIZE, QR_PNG_SIZE);
    const link = document.createElement('a');
    link.download = `${title.replace(/[^\w-]+/g, '-').toLowerCase()}-qr.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return { canShare, share, downloadQr };
};
