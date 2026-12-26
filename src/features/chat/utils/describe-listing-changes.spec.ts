import { describe, expect, it } from 'vitest';

import { buildFactSheet } from '@/features/chat/utils/build-fact-sheet';
import { type PublicListing } from '@/features/listings/types/listing';

import { describeListingChanges } from './describe-listing-changes';

const listing: PublicListing = {
  id: 'l1', slug: 's1', status: 'active', askingPrice: 10_000, currency: 'USD', dealType: 'inspection',
  car: { make: 'Toyota', model: 'Prius', year: 2015, mileageKm: 180_000, fuel: 'hybrid', gearbox: 'automatic', engine: '1.8', bodyType: '', color: 'white' },
  highlights: ['New tyres'], flaws: [{ description: 'Scratch', location: 'rear bumper' }], facts: [{ topic: 'Accidents', detail: 'None' }],
  trades: { allowed: false, rules: '' }, viewing: [{ days: 'weekends', from: '11:00', to: '18:00' }], meetingArea: 'Vake', originalListingUrl: '',
  confirmedAt: '2026-12-20T10:00:00.000Z', createdAt: '2026-12-19T10:00:00.000Z',
};
const changes = (edit: Partial<PublicListing>) => describeListingChanges(buildFactSheet(listing), buildFactSheet({ ...listing, ...edit }));
const note = (edit: Partial<PublicListing>) => changes(edit)?.note;

describe('describeListingChanges', () => {
  it('says nothing when the facts are the same, also after a new "last updated" date', () => {
    expect(changes({})).toBeNull();
    expect(changes({ confirmedAt: '2026-12-26T10:00:00.000Z' })).toBeNull();
  });

  it.each([
    { edit: { car: { ...listing.car, model: 'Aqua' } }, part: 'the car name' },
    { edit: { car: { ...listing.car, mileageKm: 181_000 } }, part: 'the basics (mileage, fuel, gearbox and so on)' },
    { edit: { dealType: 'offers-only' as const }, part: 'the deal type' },
    { edit: { highlights: [] }, part: 'the highlights' },
    { edit: { facts: [...listing.facts, { topic: 'Known flaws in the engine?', detail: 'No' }] }, part: "the seller's answers" },
    { edit: { viewing: [{ days: 'weekdays' as const, from: '11:00', to: '18:00' }] }, part: 'the viewing times' },
    { edit: { meetingArea: 'Saburtalo' }, part: 'the viewing area' },
    { edit: { trades: { allowed: true, rules: 'SUVs only' } }, part: 'the trade rules' },
  ])('names only the changed part: $part', ({ edit, part }) => {
    expect(note(edit)).toContain(`Changed: ${part}.`);
  });

  it('asks the agent to have changed flaws accepted again', () => {
    const edit = { flaws: [...listing.flaws, { description: 'Cracked lamp', location: 'front left' }] };

    expect(note(edit)).toMatch(/Changed: the known flaws\..*accept/);
    expect(note(edit)).not.toContain('Earlier prices');
    expect(changes(edit)?.flawsChanged).toBe(true);
    expect(changes({ highlights: [] })?.flawsChanged).toBe(false);
  });

  it('tells the agent that earlier prices may not hold after a new asking price', () => {
    expect(note({ askingPrice: 9_500 })).toMatch(/Changed: the asking price\..*Earlier prices/);
  });
});
