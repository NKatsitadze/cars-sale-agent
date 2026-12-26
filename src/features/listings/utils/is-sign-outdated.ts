import { type CreateListingInputType } from '@/features/listings/validations/listing';

type SignFacts = Pick<CreateListingInputType, 'car' | 'askingPrice' | 'currency'>;

/** What the printed sign shows besides the link (see car-sign.tsx). */
const onSign = ({ car, askingPrice, currency }: SignFacts) => [car.make, car.model, car.year, car.mileageKm, car.fuel, car.gearbox, askingPrice, currency];

/** Whether an edit changed something that is printed on the sign in the car window. The QR code itself never changes. */
export function isSignOutdated(before: SignFacts, after: SignFacts): boolean {
  const now = onSign(after);
  return onSign(before).some((value, index) => value !== now[index]);
}
