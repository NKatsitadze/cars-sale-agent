import { describe, expect, it } from 'vitest';

import { CreateListingInputSchema, type CreateListingInputType, UpdateListingInputSchema } from './listing';

const VALID: CreateListingInputType = {
  car: { make: 'Toyota', model: 'Prius', year: 2015, mileageKm: 180_000, fuel: 'hybrid', gearbox: 'automatic', engine: '1.8', bodyType: '', color: 'white' },
  askingPrice: 10_000,
  floorPrice: 9_000,
  currency: 'USD',
  highlights: ['New tyres'],
  flaws: [{ description: 'Scratch about 10 cm', location: 'rear bumper, left side' }],
  facts: [{ topic: 'Service history', detail: 'Full, at the dealer' }],
  style: 'normal',
  dealType: 'inspection',
  trades: { allowed: false, rules: '' },
  viewing: [{ days: 'weekends', from: '11:00', to: '17:00' }],
  meetingArea: 'Vake, Tbilisi',
  originalListingUrl: '',
};
const issues = (input: unknown) => (CreateListingInputSchema.safeParse(input).error?.issues ?? []).map((issue) => `${issue.path.join('.')}: ${issue.message}`);

describe('CreateListingInputSchema', () => {
  it('accepts a complete listing and trims text', () => {
    const parsed = CreateListingInputSchema.parse({ ...VALID, meetingArea: '  Vake  ' });
    expect(parsed.meetingArea).toBe('Vake');
  });

  it('accepts a minimum equal to the asking price, and an https listing link', () => {
    expect(issues({ ...VALID, floorPrice: 10_000, originalListingUrl: 'https://www.myauto.ge/ka/pr/123' })).toEqual([]);
  });

  it.each([
    [{ ...VALID, floorPrice: 10_001 }, "floorPrice: Your minimum can't be higher than the asking price"],
    [{ ...VALID, askingPrice: 0 }, 'askingPrice: Must be more than 0'],
    [{ ...VALID, askingPrice: 9_999.5 }, 'askingPrice: Whole amounts only'],
    [{ ...VALID, viewing: [] }, 'viewing: Add at least one time'],
    [{ ...VALID, viewing: [{ days: 'weekdays', from: '18:00', to: '09:00' }] }, 'viewing.0.to: End after the start'],
    [{ ...VALID, viewing: [{ days: 'weekdays', from: '9:00', to: '18:00' }] }, 'viewing.0.from: Use HH:MM'],
    [{ ...VALID, flaws: [{ description: '  ', location: 'door' }] }, 'flaws.0.description: Required'],
    [{ ...VALID, originalListingUrl: 'javascript:alert(1)' }, 'originalListingUrl: Invalid URL'],
  ])('rejects case %# with "%s"', (input, message) => {
    expect(issues(input)).toContain(message);
  });

  it('rejects a car year before 1950 or after next year', () => {
    expect(issues({ ...VALID, car: { ...VALID.car, year: 1949 } })).toHaveLength(1);
    expect(issues({ ...VALID, car: { ...VALID.car, year: new Date().getFullYear() + 2 } })).toHaveLength(1);
  });
});

describe('UpdateListingInputSchema', () => {
  const edit = { ...VALID, revision: 0 };

  it('keeps the revision and the buyer question a fact answers, up to a full question as the topic', () => {
    const question = 'Q'.repeat(120);
    const parsed = UpdateListingInputSchema.parse({ ...edit, facts: [{ topic: question, detail: 'Yes', question }, { topic: 'Tyres', detail: 'New' }] });

    expect(parsed).toMatchObject({ revision: 0, facts: [{ topic: question, question }, { topic: 'Tyres' }] });
    expect(CreateListingInputSchema.parse({ ...VALID, facts: [{ topic: 'a', detail: 'b', question }] }).facts).toEqual([{ topic: 'a', detail: 'b' }]);
  });

  it('checks the minimum like publishing does, and needs a revision', () => {
    const messages = (input: unknown) => (UpdateListingInputSchema.safeParse(input).error?.issues ?? []).map((issue) => issue.path.join('.'));

    expect(messages({ ...edit, floorPrice: 10_001 })).toEqual(['floorPrice']);
    expect(messages(VALID)).toEqual(['revision']);
  });
});
