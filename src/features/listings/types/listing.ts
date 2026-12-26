import { type ObjectId, type WithId } from 'mongodb';

import { type CreateListingInputType, type UpdateListingInputType } from '@/features/listings/validations/listing';
import { type ListingDraftType } from '@/features/listings/validations/listing-draft';
import { type NegotiationStyle } from '@/features/negotiation/types/negotiation';

/** One photo for the draft, already checked and read into memory. It is never stored. */
export type DraftPhoto = { mediaType: 'image/jpeg' | 'image/png' | 'image/webp'; data: string };

export type DraftListingServiceParams = { sellerId: string; text: string; photos: DraftPhoto[] };

export type ListingDraftResponse = { draft: ListingDraftType };

export type ListingStatus = 'active' | 'paused' | 'sold';

/** Everything about a car except its minimum price, which lives only in `listing_floors`. */
export type ListingDocument = Omit<CreateListingInputType, 'floorPrice' | 'style'> & {
  sellerId: ObjectId;
  slug: string;
  status: ListingStatus;
  style: NegotiationStyle;
  /** When the seller last confirmed the facts (shown to buyers as "last updated"). */
  confirmedAt: Date;
  /** When the "still for sale?" check-in went out, until the seller answers it. */
  checkInSentAt: Date | null;
  /** The current price terms in `listing_floors`. Missing or null: the terms the car was published with. */
  termsId?: string | null;
  /** Counts saved edits, so an edit made from an old copy is refused. Missing: never edited. */
  revision?: number;
  createdAt: Date;
  updatedAt: Date;
};

export type StoredListing = WithId<ListingDocument>;

/** What a buyer negotiates within. An edit adds a new version; buyers who already negotiate keep theirs. */
export type ListingTerms = { askingPrice: number; floorPrice: number; currency: ListingDocument['currency'] };

export type ListingTermsVersion = ListingTerms & { id: string };

/**
 * The seller's secret minimum, kept apart so no listing query can ever return it. A car that was never re-priced has only
 * `floorPrice`; the first price change moves it into `terms` (the original version, then every newer one).
 */
export type ListingFloorDocument = {
  listingId: ObjectId;
  sellerId: ObjectId;
  floorPrice?: number;
  terms?: ListingTermsVersion[];
  updatedAt: Date;
};

/** Client-safe listing: string ids, ISO dates, and never the floor. */
export type Listing = Omit<
  ListingDocument,
  'sellerId' | 'confirmedAt' | 'checkInSentAt' | 'termsId' | 'revision' | 'createdAt' | 'updatedAt'
> & {
  id: string;
  confirmedAt: string;
  createdAt: string;
};

export type ListingResponse = { listing: Listing };

/** What buyers (and the buyer chat agent) get: no ids of the seller, and not the negotiation style either. */
export type PublicListing = Omit<Listing, 'style'>;

export type PublicListingServiceParams = { slug: string };

export type CreateListingServiceParams = { sellerId: string; input: CreateListingInputType };

export type SellerListingServiceParams = { sellerId: string; listingId: string };

export type UpdateListingServiceParams = SellerListingServiceParams & { input: UpdateListingInputType };

/** The edit page's form, for the owner only: the one response that carries the minimum. */
export type ListingForEditResponse = { values: UpdateListingInputType; questions: string[] };

export type ListListingsServiceParams = { sellerId: string };

export type ListingsListResponse = { listings: Listing[] };

/** What's waiting on one car: open deals and questions its listing didn't answer. */
export type ListingActivity = { openDeals: number; unanswered: number };

export type ListingActivityServiceParams = { listingIds: string[] };

export type ListingActivityResponse = { activity: Record<string, ListingActivity> };

export type ChangeListingStatusServiceParams = { listing: StoredListing; status: ListingStatus; exceptDealId?: ObjectId };

export type SetListingStatusServiceParams = SellerListingServiceParams & { status: ListingStatus };

export type ListingStatusResponse = { status: ListingStatus };
