import { describe, expect, it } from 'vitest';

import { type HttpError } from '@/shared/lib/http';

import { toChatErrorMessage } from './to-chat-error-message';

const httpError = (code: string | undefined, status: number): HttpError => Object.assign(new Error(code ?? 'x'), { code, status });

describe('toChatErrorMessage', () => {
  it('explains known error codes', () => {
    expect(toChatErrorMessage(httpError('RATE_LIMITED', 429))).toBe('Too many messages for now. Please wait a little and try again.');
    expect(toChatErrorMessage(httpError('LISTING_CLOSED', 409))).toBe('This car is no longer taking offers.');
  });

  it('falls back to a generic line for anything else', () => {
    expect(toChatErrorMessage(httpError('INTERNAL', 500))).toBe('Something went wrong. Please try again.');
    expect(toChatErrorMessage(new Error('network down'))).toBe('Something went wrong. Please try again.');
  });
});
