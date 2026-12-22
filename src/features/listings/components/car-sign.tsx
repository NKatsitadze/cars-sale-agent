import { ListingQr } from '@/features/listings/components/listing-qr';
import { PrintButton } from '@/features/listings/components/print-button';
import { type Listing } from '@/features/listings/types/listing';
import { formatPrice } from '@/features/listings/utils/format-price';

type CarSignProps = { listing: Listing; url: string };

/** An A4 "for sale" sign for the car window: big price and a QR code instead of a phone number. */
export const CarSign = ({ listing, url }: CarSignProps) => {
  const { car } = listing;

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 p-8 text-center print:min-h-0 print:p-0">
      <PrintButton />
      <div className="flex w-full flex-col items-center gap-6 rounded-2xl border-4 border-foreground bg-white p-10 text-slate-900 print:border-slate-900">
        <p className="text-6xl font-bold tracking-tight">FOR SALE</p>
        <div className="flex flex-col gap-1">
          <p className="text-3xl font-semibold">{car.make} {car.model} {car.year}</p>
          <p className="text-xl">{car.mileageKm.toLocaleString('en-US')} km · {car.fuel} · {car.gearbox}</p>
        </div>
        <p className="font-mono text-5xl font-bold">{formatPrice(listing.askingPrice, listing.currency)}</p>
        <ListingQr url={url} size={280} />
        <p className="max-w-md text-2xl font-semibold">Scan for details, questions and offers. Answered 24/7.</p>
        <p className="font-mono text-base">{url}</p>
      </div>
    </div>
  );
};
