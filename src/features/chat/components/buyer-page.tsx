import { BuyerChat } from '@/features/chat/components/buyer-chat';
import { BuyerTopBar } from '@/features/chat/components/buyer-top-bar';
import { CarDetails } from '@/features/chat/components/car-details';
import { CarHero } from '@/features/chat/components/car-hero';
import { ChatSession } from '@/features/chat/components/chat-session';
import { ListingNotice } from '@/features/chat/components/listing-notice';
import { MobileChatBar } from '@/features/chat/components/mobile-chat-bar';
import { SafetyNotes } from '@/features/chat/components/safety-notes';
import { type PublicListing } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';

type BuyerPageProps = { listing: PublicListing; smsEnabled: boolean };

/**
 * What a buyer sees after scanning the QR code. Phones: the car first, with a bar at the bottom that opens the chat.
 * Large screens: the car on the left, the chat beside it, staying in view while the buyer scrolls.
 */
export const BuyerPage = ({ listing, smsEnabled }: BuyerPageProps) => {
  const carName = carTitle(listing.car);

  return (
    <>
      <ChatSession slug={listing.slug} carName={carName} closed={listing.status !== 'active'} smsEnabled={smsEnabled} />
      <BuyerTopBar />
      <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 pt-4 pb-32 sm:px-6 lg:grid-cols-5 lg:gap-8 lg:pt-8 lg:pb-12">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <ListingNotice status={listing.status} />
          <CarHero
            car={listing.car}
            askingPrice={listing.askingPrice}
            currency={listing.currency}
            dealType={listing.dealType}
            originalListingUrl={listing.originalListingUrl}
            confirmedAt={listing.confirmedAt}
          />
          <CarDetails
            flaws={listing.flaws}
            facts={listing.facts}
            highlights={listing.highlights}
            viewing={listing.viewing}
            meetingArea={listing.meetingArea}
            trades={listing.trades}
          />
          <SafetyNotes />
        </div>
        <div className="hidden lg:col-span-2 lg:block">
          <BuyerChat className="sticky top-6 h-160 rounded-3xl border border-border/80 shadow-card" />
        </div>
      </main>
      <MobileChatBar carName={carName} askingPrice={listing.askingPrice} currency={listing.currency} />
    </>
  );
};
