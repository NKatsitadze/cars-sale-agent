import { describe, expect, it } from 'vitest';

import { DEFAULT_CAR_PAINT } from '@/features/listings/constants/car-illustration';
import { carPaint } from '@/features/listings/utils/car-paint';

describe('carPaint', () => {
  it('reads colour words in English, Georgian and Russian', () => {
    expect(carPaint('White').fill).toBe('#F8FAFC');
    expect(carPaint('თეთრი').fill).toBe('#F8FAFC');
    expect(carPaint('тёмно-синий').fill).toBe('#2563EB');
    expect(carPaint('Dark blue').fill).toBe('#2563EB');
  });

  it('tells silver from grey, though the Russian words share a start', () => {
    expect(carPaint('серебристый').fill).toBe('#CBD5E1');
    expect(carPaint('серый').fill).toBe('#94A3B8');
  });

  it('gives light paints a darker outline so they show on light backgrounds', () => {
    const { fill, stroke } = carPaint('white');
    expect(stroke).not.toBe(fill);
  });

  it('falls back to the app green when the colour is missing or unknown', () => {
    expect(carPaint(undefined)).toEqual(DEFAULT_CAR_PAINT);
    expect(carPaint('chameleon')).toEqual(DEFAULT_CAR_PAINT);
  });
});
