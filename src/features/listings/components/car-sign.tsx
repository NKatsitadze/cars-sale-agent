import { ListingQr } from '@/features/listings/components/listing-qr';
import { PrintButton } from '@/features/listings/components/print-button';
import { type Listing } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { formatPrice } from '@/features/listings/utils/format-price';

type CarSignProps = { listing: Listing; url: string };

/** An A4 "for sale" sign for the car window: big price and a QR code instead of a phone number. Prints on one page. */
export const CarSign = ({ listing, url }: CarSignProps) => {
  const { car } = listing;

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 p-6 text-center print:min-h-0 print:p-0">
      <div className="flex flex-col items-center gap-2 print:hidden">
        <PrintButton />
        <p className="text-sm text-muted-foreground">Prints on one A4 page. Choose “Save as PDF” to keep a copy.</p>
      </div>
      <div className="flex w-full flex-col items-center overflow-hidden rounded-3xl border-4 border-primary bg-white text-slate-900 print:break-inside-avoid">
        <p className="w-full bg-primary py-6 text-6xl font-extrabold tracking-tight text-white sm:text-7xl">FOR SALE</p>
        <div className="flex flex-col items-center gap-6 px-8 py-8">
          <div className="flex flex-col gap-1">
            <p className="text-4xl font-bold">{carTitle(car)}</p>
            <p className="text-xl text-slate-600">
              {car.mileageKm.toLocaleString('en-US')} km · <span className="capitalize">{car.fuel}</span> · <span className="capitalize">{car.gearbox}</span>
            </p>
          </div>
          <p className="text-6xl font-extrabold tracking-tight tabular-nums">{formatPrice(listing.askingPrice, listing.currency)}</p>
          <ListingQr url={url} size={300} />
          <div className="flex flex-col gap-1">
            <p className="max-w-md text-2xl font-bold">Scan to ask questions or make an offer</p>
            <p className="text-lg text-slate-600">Answered 24/7 by an AI assistant for the seller</p>
          </div>
          <p className="font-mono text-base text-slate-600">{url.replace(/^https?:\/\//, '')}</p>
        </div>
      </div>
    </div>
  );
};
