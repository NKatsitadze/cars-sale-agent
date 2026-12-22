import Link from 'next/link';

import { CopyLink } from '@/features/listings/components/copy-link';
import { ListingQr } from '@/features/listings/components/listing-qr';
import { type Listing } from '@/features/listings/types/listing';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';

type ListingShareProps = { listing: Listing; url: string };

/** After publishing: the buyer link for the seller's ad, and the QR code / printable sign for the car window. */
export const ListingShare = ({ listing, url }: ListingShareProps) => {
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Put this link in your ad</CardTitle>
          <CardDescription>Instead of your phone number, write: “Questions or offers? My assistant answers 24/7:” and paste the link.</CardDescription>
        </CardHeader>
        <CardContent>
          <CopyLink url={url} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Or put a sign on the car</CardTitle>
          <CardDescription>People passing by scan the code instead of calling you.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <ListingQr url={url} size={160} />
          <Button asChild size="lg" variant="outline">
            <Link href={`/sign/${listing.id}`}>Open the printable sign</Link>
          </Button>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">Serious deals arrive in your Telegram chat with our bot. Nothing else will bother you.</p>
    </>
  );
};
