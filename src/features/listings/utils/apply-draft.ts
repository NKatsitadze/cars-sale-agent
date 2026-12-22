import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { type ListingDraftType } from '@/features/listings/validations/listing-draft';

type DraftFormValues = Pick<CreateListingInputType, 'car' | 'highlights' | 'flaws' | 'facts'> &
  Partial<Pick<CreateListingInputType, 'askingPrice' | 'currency'>>;

const CURRENCIES: ReadonlyArray<CreateListingInputType['currency']> = ['USD', 'GEL', 'EUR'];

/**
 * The AI draft as form values for the seller to check. Unknown values stay empty (never guessed), so the form asks
 * for them; every flaw keeps its words and location.
 */
export function applyDraft(draft: ListingDraftType): DraftFormValues {
  const currency = CURRENCIES.find((code) => code === draft.currency?.toUpperCase());
  const car = {
    make: draft.make ?? '',
    model: draft.model ?? '',
    year: draft.year ?? undefined,
    mileageKm: draft.mileageKm ?? undefined,
    fuel: draft.fuel ?? undefined,
    gearbox: draft.gearbox ?? undefined,
    engine: draft.engine ?? '',
    bodyType: draft.bodyType ?? '',
    color: draft.color ?? '',
  } as CreateListingInputType['car'];

  return {
    car,
    highlights: draft.highlights,
    flaws: draft.flaws.map(({ description, location }) => ({ description, location })),
    facts: draft.facts.map(({ topic, detail }) => ({ topic, detail })),
    ...(draft.askingPrice !== null && { askingPrice: Math.round(draft.askingPrice) }),
    ...(currency && { currency }),
  };
}
