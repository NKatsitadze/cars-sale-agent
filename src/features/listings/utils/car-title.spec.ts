import { describe, expect, it } from 'vitest';

import { carTitle } from './car-title';

describe('carTitle', () => {
  it('reads make, model, year', () => {
    expect(carTitle({ make: 'Toyota', model: 'Prius', year: 2015 })).toBe('Toyota Prius 2015');
  });
});
