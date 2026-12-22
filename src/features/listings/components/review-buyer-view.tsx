'use client';

import { useFormContext, useWatch } from 'react-hook-form';

import { ReviewSection } from '@/features/listings/components/review-section';
import { type CreateListingInputType } from '@/features/listings/validations/listing';

/** Everything buyers (and the agent) will see. */
export const ReviewBuyerView = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const [car, askingPrice, currency, flaws, facts, highlights, viewing, meetingArea] = useWatch({
    control,
    name: ['car', 'askingPrice', 'currency', 'flaws', 'facts', 'highlights', 'viewing', 'meetingArea'],
  });
  const details = [car.year, `${(car.mileageKm ?? 0).toLocaleString('en-US')} km`, car.fuel, car.gearbox, car.engine, car.color].filter(Boolean);

  return (
    <div className="flex flex-col gap-5 rounded-lg border border-border p-4">
      <div>
        <p className="text-lg font-bold">{car.make} {car.model}</p>
        <p className="font-mono text-2xl font-semibold">{askingPrice?.toLocaleString('en-US')} {currency}</p>
        <p className="text-sm text-muted-foreground">{details.join(' · ')}</p>
      </div>
      <ReviewSection title="Known flaws">
        {flaws.length ? flaws.map((flaw) => <p key={`${flaw.description}-${flaw.location}`}>• {flaw.description}: {flaw.location}</p>) : <p>None listed</p>}
      </ReviewSection>
      <ReviewSection title="Answers for buyers">
        {facts.length ? facts.map((fact) => <p key={fact.topic}><span className="font-medium">{fact.topic}:</span> {fact.detail}</p>) : <p>None yet</p>}
      </ReviewSection>
      {highlights.length > 0 && (
        <ReviewSection title="Highlights">
          {highlights.map((highlight) => <p key={highlight}>• {highlight}</p>)}
        </ReviewSection>
      )}
      <ReviewSection title="Viewings">
        {viewing.map((slot) => <p key={`${slot.days}-${slot.from}`}>{slot.days.replace('-', ' ')}, {slot.from}–{slot.to}</p>)}
        <p className="text-muted-foreground">{meetingArea}</p>
      </ReviewSection>
    </div>
  );
};
