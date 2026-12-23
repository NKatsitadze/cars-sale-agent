export const REDIS_MAX_RETRIES = 2;
export const REDIS_RETRY_DELAY_MS = 1000;
export const REDIS_SENTINEL_MASTER_NAME = 'mymaster';

/**
 * Fail fast instead of hanging: by default ioredis keeps reconnecting and queues every command until it gets through, so
 * an unreachable server (wrong host, or TLS off for a TLS-only server) left requests spinning forever.
 */
export const REDIS_FAIL_FAST = { connectTimeout: 5_000, maxRetriesPerRequest: 1 } as const;
