import { beforeEach, describe, expect, it, vi } from 'vitest';

const envValues = vi.hoisted(() => ({ CAR_AGENT_ANTHROPIC_API_KEY: 'sk-test' as string | undefined }));
vi.mock('@/shared/lib/env', () => ({ env: { get: () => envValues } }));
vi.mock('@anthropic-ai/sdk', () => ({ default: vi.fn(function FakeAnthropic(this: { options: unknown }, options: unknown) { this.options = options; }) }));

import Anthropic from '@anthropic-ai/sdk';

import { AnthropicClientManager } from './anthropic';

describe('AnthropicClientManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    envValues.CAR_AGENT_ANTHROPIC_API_KEY = 'sk-test';
  });

  it('creates one client with the project key, on first use', () => {
    const manager = new AnthropicClientManager();
    expect(Anthropic).not.toHaveBeenCalled();

    const first = manager.get();
    expect(manager.get()).toBe(first);
    expect(Anthropic).toHaveBeenCalledTimes(1);
    expect(Anthropic).toHaveBeenCalledWith({ apiKey: 'sk-test' });
  });

  it('refuses to create a client without a key', () => {
    envValues.CAR_AGENT_ANTHROPIC_API_KEY = undefined;

    expect(() => new AnthropicClientManager().get()).toThrow('CAR_AGENT_ANTHROPIC_API_KEY is not set');
  });
});
