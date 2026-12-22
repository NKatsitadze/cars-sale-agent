import { DAY_LABEL } from '@/features/chat/constants/buyer-page';
import { ReviewSection } from '@/features/listings/components/review-section';
import { type PublicListing } from '@/features/listings/types/listing';

type CarDetailsProps = { listing: PublicListing };

/** Everything the seller confirmed: known flaws (in words, with where they are), answers, highlights, viewings. */
export const CarDetails = ({ listing }: CarDetailsProps) => {
  return (
    <div className="flex flex-col gap-6">
      <ReviewSection title="Known flaws">
        {listing.flaws.length ? (
          <ul className="flex flex-col gap-1">
            {listing.flaws.map((flaw) => (
              <li key={`${flaw.description}-${flaw.location}`}>
                • {flaw.description} <span className="text-muted-foreground">({flaw.location})</span>
              </li>
            ))}
          </ul>
        ) : <p>None listed by the seller</p>}
      </ReviewSection>
      {listing.facts.length > 0 && (
        <ReviewSection title="From the seller">
          {listing.facts.map((fact) => <p key={fact.topic}><span className="font-medium">{fact.topic}:</span> {fact.detail}</p>)}
        </ReviewSection>
      )}
      {listing.highlights.length > 0 && (
        <ReviewSection title="Highlights">
          <ul className="flex flex-col gap-1">{listing.highlights.map((highlight) => <li key={highlight}>• {highlight}</li>)}</ul>
        </ReviewSection>
      )}
      <ReviewSection title="Viewings">
        {listing.viewing.map((slot) => <p key={`${slot.days}-${slot.from}`}>{DAY_LABEL[slot.days]}, {slot.from}–{slot.to}</p>)}
        <p className="text-muted-foreground">Area: {listing.meetingArea}</p>
      </ReviewSection>
      <ReviewSection title="Trades">
        <p>{listing.trades.allowed ? `Considered${listing.trades.rules ? `: ${listing.trades.rules}` : ''}` : 'Not accepted'}</p>
      </ReviewSection>
    </div>
  );
};
