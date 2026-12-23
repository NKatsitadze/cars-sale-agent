import { describe, expect, it } from 'vitest';

import { bodyCategory } from '@/features/listings/utils/body-category';

describe('bodyCategory', () => {
  it('reads body types in English, Russian and Georgian, in any case', () => {
    expect(bodyCategory('Hatchback')).toBe('hatchback');
    expect(bodyCategory('SUV / crossover')).toBe('suv');
    expect(bodyCategory('кроссовер')).toBe('suv');
    expect(bodyCategory('უნივერსალი')).toBe('wagon');
    expect(bodyCategory('Pick-up')).toBe('pickup');
    expect(bodyCategory('Coupé')).toBe('coupe');
  });

  it('treats an Audi "Avant" as a wagon, not a van', () => {
    expect(bodyCategory('Avant')).toBe('wagon');
    expect(bodyCategory('Minivan')).toBe('minivan');
  });

  it('draws a sedan when the body type is missing or unknown', () => {
    expect(bodyCategory(undefined)).toBe('sedan');
    expect(bodyCategory('')).toBe('sedan');
    expect(bodyCategory('limousine-ish')).toBe('sedan');
  });
});
