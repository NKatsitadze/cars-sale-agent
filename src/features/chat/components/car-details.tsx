import { CalendarDays, CircleCheck, Clock, MapPin, MessageSquareQuote, Repeat2, Sparkles, TriangleAlert } from 'lucide-react';

import { DAY_LABEL } from '@/features/chat/constants/buyer-page';
import { type PublicListing } from '@/features/listings/types/listing';
import { SectionCard } from '@/shared/components/display/section-card';

type CarDetailsProps = Pick<PublicListing, 'flaws' | 'facts' | 'highlights' | 'viewing' | 'meetingArea' | 'trades'>;

/** Everything the seller confirmed: known flaws (in words, with where they are), answers, highlights, viewings. */
export const CarDetails = ({ flaws, facts, highlights, viewing, meetingArea, trades }: CarDetailsProps) => (
  <div className="flex flex-col gap-4">
    <SectionCard title="Known flaws" icon={TriangleAlert} tone="warning" hint="Listed by the seller, with where they are.">
      {flaws.length ? (
        <ul className="flex flex-col gap-2">
          {flaws.map((flaw) => (
            <li
              key={`${flaw.description}-${flaw.location}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-warning-soft px-3.5 py-2.5"
            >
              <span className="font-medium">{flaw.description}</span>
              <span className="flex items-center gap-1 text-sm text-warning-foreground">
                <MapPin className="size-3.5" aria-hidden="true" /> {flaw.location}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">None listed by the seller</p>
      )}
    </SectionCard>

    {facts.length > 0 && (
      <SectionCard title="From the seller" icon={MessageSquareQuote}>
        <dl className="flex flex-col divide-y divide-border">
          {facts.map((fact) => (
            <div key={fact.topic} className="grid gap-0.5 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-3 sm:gap-4">
              <dt className="text-sm font-semibold text-muted-foreground">{fact.topic}</dt>
              <dd className="text-sm sm:col-span-2">{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </SectionCard>
    )}

    {highlights.length > 0 && (
      <SectionCard title="Highlights" icon={Sparkles}>
        <ul className="flex flex-col gap-2">
          {highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-2 text-sm">
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> {highlight}
            </li>
          ))}
        </ul>
      </SectionCard>
    )}

    <div className="grid gap-4 sm:grid-cols-2">
      <SectionCard title="Viewings" icon={CalendarDays}>
        <ul className="flex flex-col gap-2 text-sm">
          {viewing.map((slot) => (
            <li key={`${slot.days}-${slot.from}`} className="flex items-center gap-2">
              <Clock className="size-4 text-muted-foreground" aria-hidden="true" /> {DAY_LABEL[slot.days]}, {slot.from}–{slot.to}
            </li>
          ))}
          <li className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="size-4" aria-hidden="true" /> {meetingArea}
          </li>
        </ul>
      </SectionCard>
      <SectionCard title="Trades" icon={Repeat2}>
        <p className="text-sm">{trades.allowed ? `Considered${trades.rules ? `: ${trades.rules}` : ''}` : 'Not accepted'}</p>
      </SectionCard>
    </div>
  </div>
);
