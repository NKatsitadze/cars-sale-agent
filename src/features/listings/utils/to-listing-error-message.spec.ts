import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/utils/error-message', () => ({ getErrorMessage: vi.fn() }));

import { getErrorMessage } from '@/shared/utils/error-message';

import { toListingErrorMessage } from './to-listing-error-message';

describe('toListingErrorMessage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('turns a known error code into a plain sentence', () => {
    vi.mocked(getErrorMessage).mockReturnValue('RATE_LIMITED');

    expect(toListingErrorMessage(new Error('RATE_LIMITED'), 'fallback')).toMatch(/try again in an hour/);
  });

  it('uses the fallback for unknown codes, so raw codes never reach the seller', () => {
    vi.mocked(getErrorMessage).mockReturnValue('SOMETHING_ODD');

    expect(toListingErrorMessage(new Error('SOMETHING_ODD'), 'fallback')).toBe('fallback');
  });

  it('shows nothing while the page is redirecting to sign-in', () => {
    vi.mocked(getErrorMessage).mockReturnValue(null);

    expect(toListingErrorMessage(new Error('x'), 'fallback')).toBeNull();
  });
});
