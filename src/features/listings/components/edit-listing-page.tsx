import { EditListingForm } from '@/features/listings/components/edit-listing-form';
import { carTitle } from '@/features/listings/utils/car-title';
import { type UpdateListingInputType } from '@/features/listings/validations/listing';

type EditListingPageProps = { listingId: string; values: UpdateListingInputType; questions: string[] };

/** Editing a published car: what stays the same, then the form. */
export const EditListingPage = ({ listingId, values, questions }: EditListingPageProps) => (
  <div className="animate-rise flex flex-col gap-6">
    <div className="flex flex-col gap-1">
      <h1 className="text-3xl font-extrabold tracking-tight">Edit your {carTitle(values.car)}</h1>
      <p className="text-muted-foreground">
        Your link and QR code stay the same. Buyers who are already negotiating keep the price they started with, unless your new price is lower.
      </p>
    </div>
    <EditListingForm listingId={listingId} values={values} questions={questions} />
  </div>
);
