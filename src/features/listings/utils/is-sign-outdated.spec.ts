import { describe, expect, it } from 'vitest';

import { isSignOutdated } from './is-sign-outdated';

const car = { make: 'Toyota', model: 'Prius', year: 2015, mileageKm: 180_000, fuel: 'hybrid', gearbox: 'automatic', engine: '1.8', bodyType: '', color: 'white' } as const;
const before = { car, askingPrice: 10_000, currency: 'USD' as const };

describe('isSignOutdated', () => {
  it.each([
    { askingPrice: 9_500 }, { currency: 'EUR' as const }, { car: { ...car, model: 'Aqua' } }, { car: { ...car, mileageKm: 181_000 } }, { car: { ...car, fuel: 'petrol' as const } },
  ])('is true when something printed changed (%o)', (change) => {
    expect(isSignOutdated(before, { ...before, ...change })).toBe(true);
  });

  it('is false for anything the sign does not show', () => {
    expect(isSignOutdated(before, { ...before, car: { ...car, color: 'black', engine: '' } })).toBe(false);
  });
});
