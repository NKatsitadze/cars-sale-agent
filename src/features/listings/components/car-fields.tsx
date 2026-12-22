'use client';

import { useFormContext } from 'react-hook-form';

import { FUEL_OPTIONS, GEARBOX_OPTIONS } from '@/features/listings/constants/sell';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormNumberField } from '@/shared/components/form/form-number-field';
import { FormSelectField } from '@/shared/components/form/form-select-field';
import { FormTextField } from '@/shared/components/form/form-text-field';

/** The basic facts every buyer asks first. */
export const CarFields = () => {
  const { control } = useFormContext<CreateListingInputType>();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormTextField control={control} name="car.make" label="Make" placeholder="Toyota" />
      <FormTextField control={control} name="car.model" label="Model" placeholder="Prius" />
      <FormNumberField control={control} name="car.year" label="Year" placeholder="2015" />
      <FormNumberField control={control} name="car.mileageKm" label="Mileage (km)" placeholder="180000" />
      <FormSelectField control={control} name="car.fuel" label="Fuel" options={FUEL_OPTIONS} />
      <FormSelectField control={control} name="car.gearbox" label="Gearbox" options={GEARBOX_OPTIONS} />
      <FormTextField control={control} name="car.engine" label="Engine (optional)" placeholder="1.8" />
      <FormTextField control={control} name="car.color" label="Colour (optional)" placeholder="White" />
    </div>
  );
};
