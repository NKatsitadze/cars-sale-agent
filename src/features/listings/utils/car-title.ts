import { type CreateListingInputType } from '@/features/listings/validations/listing';

/** "Toyota Prius 2015". */
export function carTitle({ make, model, year }: Pick<CreateListingInputType['car'], 'make' | 'model' | 'year'>): string {
  return `${make} ${model} ${year}`;
}
