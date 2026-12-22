'use client';

import QRCode from 'react-qr-code';

type ListingQrProps = { url: string; size: number };

/** The buyer link as a QR code (black on white, so it scans from print and from screens). */
export const ListingQr = ({ url, size }: ListingQrProps) => {
  return (
    <div role="img" aria-label="QR code: scan to see the car and make an offer" className="inline-flex rounded-lg bg-white p-3">
      <QRCode value={url} size={size} aria-hidden />
    </div>
  );
};
