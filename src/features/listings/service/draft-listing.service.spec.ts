import { beforeEach, describe, expect, it, vi } from 'vitest';

const parse = vi.hoisted(() => vi.fn());
vi.mock('@/shared/lib/anthropic', () => ({ anthropic: { get: () => ({ messages: { parse } }) } }));
vi.mock('@/features/listings/repository/draft-limit', () => ({ draftLimitRepository: { count: vi.fn(), countToday: vi.fn() } }));

import { draftLimitRepository } from '@/features/listings/repository/draft-limit';

import { draftListingService } from './draft-listing.service';

const draft = {
  make: 'Toyota', model: 'Prius', year: 2015, mileageKm: 180_000, fuel: 'hybrid', gearbox: 'automatic', engine: '1.8', bodyType: null,
  color: 'white', askingPrice: 10_000, currency: 'USD', highlights: [], flaws: [], facts: [], unclear: [],
};
const photo = { mediaType: 'image/jpeg' as const, data: 'AAAA' };
const request = () => parse.mock.lastCall?.[0] as { model: string; system: string; output_config: { effort: string }; messages: [{ content: Array<{ type: string; text?: string }> }] };

describe('draftListingService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(draftLimitRepository.count).mockResolvedValue(1);
    vi.mocked(draftLimitRepository.countToday).mockResolvedValue(1);
    parse.mockResolvedValue({ stop_reason: 'end_turn', parsed_output: draft });
  });

  it('sends the photos and the text (marked as data) to the draft model and returns the draft', async () => {
    await expect(draftListingService({ sellerId: 's1', text: '  Prius 2015, 180k km  ', photos: [photo] })).resolves.toEqual({ data: { draft }, status: 200 });

    const { model, system, output_config: outputConfig, messages } = request();
    expect(model).toBe('claude-haiku-5-5');
    expect(system).toContain('Never estimate a value such as mileage');
    expect(outputConfig.effort).toBe('low');
    expect(messages[0].content.map((block) => block.type)).toEqual(['image', 'text']);
    expect(messages[0].content[1]?.text).toBe("The seller's listing text:\n<listing>\nPrius 2015, 180k km\n</listing>");
    expect(draftLimitRepository.count).toHaveBeenCalledWith('s1', 3_600);
  });

  it('works from photos alone', async () => {
    await draftListingService({ sellerId: 's1', text: '', photos: [photo] });

    expect(request().messages[0].content.at(-1)?.text).toBe('The seller gave no text, only photos.');
  });

  it('refuses an empty listing without calling the model or counting it', async () => {
    await expect(draftListingService({ sellerId: 's1', text: '   ', photos: [] })).resolves.toEqual({ data: { error: 'EMPTY_LISTING' }, status: 400 });
    expect(draftLimitRepository.count).not.toHaveBeenCalled();
    expect(parse).not.toHaveBeenCalled();
  });

  it('refuses after too many drafts in the window, before any model call', async () => {
    vi.mocked(draftLimitRepository.count).mockResolvedValue(11);

    await expect(draftListingService({ sellerId: 's1', text: 'x', photos: [] })).resolves.toEqual({ data: { error: 'RATE_LIMITED' }, status: 429 });
    expect(parse).not.toHaveBeenCalled();
  });

  it('stops at the app-wide daily cap, whatever the seller', async () => {
    vi.mocked(draftLimitRepository.countToday).mockResolvedValue(301);

    await expect(draftListingService({ sellerId: 's1', text: 'x', photos: [] })).resolves.toEqual({ data: { error: 'RATE_LIMITED' }, status: 429 });
    expect(parse).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'a refusal', reply: { stop_reason: 'refusal', parsed_output: null } },
    { name: 'a cut-off reply', reply: { stop_reason: 'max_tokens', parsed_output: draft } },
    { name: 'an unparsable reply', reply: { stop_reason: 'end_turn', parsed_output: null } },
  ])('reports DRAFT_FAILED for $name', async ({ reply }) => {
    parse.mockResolvedValue(reply);

    await expect(draftListingService({ sellerId: 's1', text: 'x', photos: [] })).resolves.toEqual({ data: { error: 'DRAFT_FAILED' }, status: 502 });
  });

  it('lets API errors propagate', async () => {
    parse.mockRejectedValue(new Error('overloaded'));

    await expect(draftListingService({ sellerId: 's1', text: 'x', photos: [] })).rejects.toThrow('overloaded');
  });
});
