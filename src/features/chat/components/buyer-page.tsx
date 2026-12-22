import { BuyerChat } from '@/features/chat/components/buyer-chat';
import { CarDetails } from '@/features/chat/components/car-details';
import { CarSummary } from '@/features/chat/components/car-summary';
import { SafetyNotes } from '@/features/chat/components/safety-notes';
import { type PublicListing } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';

type BuyerPageProps = { listing: PublicListing; smsEnabled: boolean };

/**
 * What a buyer sees after scanning the QR code. Phones: the car at a glance, the chat, then the details.
 * Larger screens: the car on the left, the chat beside it.
 */
export const BuyerPage = ({ listing, smsEnabled }: BuyerPageProps) => {
  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 lg:grid-cols-2 lg:gap-x-10 lg:py-10">
      <CarSummary listing={listing} />
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <BuyerChat slug={listing.slug} carName={carTitle(listing.car)} closed={listing.status !== 'active'} smsEnabled={smsEnabled} />
      </div>
      <div className="flex flex-col gap-6">
        <CarDetails listing={listing} />
        <SafetyNotes />
      </div>
    </main>
  );
};
