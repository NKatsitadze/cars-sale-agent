'use client';

import { Download, Printer, Share2, Share } from 'lucide-react';
import Link from 'next/link';
import { useRef } from 'react';

import { CopyLink } from '@/features/listings/components/copy-link';
import { ListingQr } from '@/features/listings/components/listing-qr';
import { useShareListing } from '@/features/listings/hooks/use-share-listing';
import { SectionCard } from '@/shared/components/display/section-card';
import { Button } from '@/shared/components/ui/button';

type ListingShareProps = { listingId: string; title: string; url: string };

/** After publishing: the buyer link for the seller's ad, and the QR code / printable sign for the car window. */
export const ListingShare = ({ listingId, title, url }: ListingShareProps) => {
  const qrRef = useRef<HTMLDivElement>(null);
  const { canShare, share, downloadQr } = useShareListing({ url, title, qrRef });

  return (
    <SectionCard
      title="Share your car"
      icon={Share2}
      hint="Instead of your phone number, write “Questions or offers? My assistant answers 24/7:” and paste this link."
    >
      <div className="flex flex-col gap-5">
        <CopyLink url={url} />
        {canShare && (
          <Button type="button" variant="outline" size="lg" onClick={() => void share()}>
            <Share className="size-5" /> Share to an app
          </Button>
        )}
        <div className="flex flex-col items-center gap-5 rounded-2xl bg-muted/70 p-4 sm:flex-row sm:items-center">
          <div ref={qrRef}>
            <ListingQr url={url} size={136} />
          </div>
          <div className="flex w-full flex-col gap-2 text-center sm:text-left">
            <p className="font-bold">Or put a sign on the car</p>
            <p className="text-sm text-muted-foreground">People passing by scan the code instead of calling you.</p>
            <div className="mt-1 flex flex-col gap-2 sm:flex-row">
              <Button asChild variant="outline">
                <Link href={`/sign/${listingId}`}>
                  <Printer className="size-4" /> Open the printable sign
                </Link>
              </Button>
              <Button type="button" variant="ghost" onClick={() => void downloadQr()}>
                <Download className="size-4" /> Download QR
              </Button>
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
};
