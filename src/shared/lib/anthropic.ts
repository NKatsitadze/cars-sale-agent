import 'server-only';

import Anthropic from '@anthropic-ai/sdk';

import { env } from '@/shared/lib/env';
import { globalSingleton } from '@/shared/utils/global-singleton';

/** One Claude API client, created on first use with this project's own key (CAR_AGENT_ANTHROPIC_API_KEY). */
class AnthropicClientManager {
  private client: Anthropic | null = null;

  get(): Anthropic {
    if (this.client) return this.client;
    const { CAR_AGENT_ANTHROPIC_API_KEY } = env.get();
    if (!CAR_AGENT_ANTHROPIC_API_KEY) throw new Error('CAR_AGENT_ANTHROPIC_API_KEY is not set');
    this.client = new Anthropic({ apiKey: CAR_AGENT_ANTHROPIC_API_KEY });
    return this.client;
  }
}

export const anthropic = globalSingleton('anthropic', () => new AnthropicClientManager());

export { AnthropicClientManager };
