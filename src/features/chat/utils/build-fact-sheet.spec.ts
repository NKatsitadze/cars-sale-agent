import { ObjectId } from 'mongodb';
import { describe, expect, it } from 'vitest';

import { AGENT_RULES } from '@/features/chat/constants/agent-prompt';
import { AGENT_TOOLS } from '@/features/chat/constants/agent-tools';
import { type StoredListing } from '@/features/listings/types/listing';
import { toPublicListing } from '@/features/listings/utils/to-public-listing';

import { buildFactSheet } from './build-fact-sheet';

const stored = {
  _id: new ObjectId(), sellerId: new ObjectId(), slug: 'abc23defgh', status: 'active', style: 'eager',
  car: { make: 'Toyota', model: 'Prius', year: 2015, mileageKm: 180_000, fuel: 'hybrid', gearbox: 'automatic', engine: '1.8', bodyType: '', color: 'white' },
  askingPrice: 10_000, currency: 'USD', dealType: 'inspection',
  highlights: ['New tyres'], flaws: [{ description: 'Scratch about 10 cm', location: 'rear bumper, left' }],
  facts: [{ topic: 'Service history', detail: 'Dealer serviced until 2022' }],
  trades: { allowed: false, rules: '' }, viewing: [{ days: 'weekends', from: '11:00', to: '18:00' }], meetingArea: 'Vake, Tbilisi',
  originalListingUrl: '', confirmedAt: new Date('2026-12-20T10:00:00Z'), createdAt: new Date(), updatedAt: new Date(),
} as unknown as StoredListing;
// This car's floor (kept in listing_floors) would be 9,000. It must not appear anywhere the model reads.
const FLOOR_SPELLINGS = ['9000', '9,000', '9 000', '9.000'];

describe('buildFactSheet', () => {
  const sheet = buildFactSheet(toPublicListing(stored));

  it('gives the agent the facts, flaws with their location, viewings and the asking price', () => {
    expect(sheet).toContain('Car: Toyota Prius 2015');
    expect(sheet).toContain('Asking price: 10,000 USD');
    expect(sheet).toContain('Mileage: 180,000 km · Fuel: hybrid · Gearbox: automatic · Engine: 1.8 · Color: white');
    expect(sheet).toContain('- Scratch about 10 cm (rear bumper, left)');
    expect(sheet).toContain('- Service history: Dealer serviced until 2022');
    expect(sheet).toContain('Viewing times: Saturday and Sunday 11:00-18:00');
    expect(sheet).toContain("Trades: the seller doesn't take trades.");
    expect(sheet).toContain('Last updated by the seller: 2026-12-20');
    expect(sheet.startsWith('<listing>')).toBe(true);
  });

  it('never contains the floor or the negotiation style, nor do the rules and tools', () => {
    const everythingTheModelReads = [AGENT_RULES, JSON.stringify(AGENT_TOOLS), sheet].join('\n');

    for (const spelling of FLOOR_SPELLINGS) expect(everythingTheModelReads).not.toContain(spelling);
    expect(sheet).not.toMatch(/eager|firm/i);
  });

  it('explains offers-only and the trade rules when the seller considers trades', () => {
    const offersOnly = buildFactSheet(toPublicListing({ ...stored, dealType: 'offers-only', trades: { allowed: true, rules: 'Only SUVs' } }));

    expect(offersOnly).toContain('You never agree a price.');
    expect(offersOnly).toContain("Trades: considered. Seller's rules: Only SUVs.");
  });

  it('says so when a list is empty', () => {
    expect(buildFactSheet(toPublicListing({ ...stored, flaws: [], highlights: [] }))).toContain('Known flaws (already in the price):\n- none');
  });
});
