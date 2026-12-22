import { describe, expect, it } from 'vitest';

import { redactSecrets, redactSecretsDeep } from './redact-secrets';

// A fake token, built from parts so the source itself doesn't look like a leaked secret to scanners.
const BOT_TOKEN = ['1234567890', `AAH${'x'.repeat(32)}`].join(':');

describe('redactSecrets', () => {
  it('removes a Telegram bot token from an API URL', () => {
    expect(redactSecrets(`POST https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`)).toBe('POST https://api.telegram.org/bot[redacted]/sendMessage');
  });

  it('removes Anthropic keys and key-like query or form fields', () => {
    expect(redactSecrets(`x-api-key: ${'sk-ant-'}api03-${'a'.repeat(16)}`)).toBe('x-api-key: sk-ant-[redacted]');
    expect(redactSecrets('https://sender.ge/api/send.php?apikey=SECRET123&destination=555123456')).toBe(
      'https://sender.ge/api/send.php?apikey=[redacted]&destination=555123456',
    );
  });

  it('leaves ordinary text alone', () => {
    expect(redactSecrets('GET /api/chat/abc23defgh 200')).toBe('GET /api/chat/abc23defgh 200');
  });

  it('redacts inside nested values without changing their shape', () => {
    const breadcrumb = { category: 'fetch', data: { url: `https://api.telegram.org/bot${BOT_TOKEN}/getMe`, status_code: 200 } };

    expect(redactSecretsDeep(breadcrumb)).toEqual({ category: 'fetch', data: { url: 'https://api.telegram.org/bot[redacted]/getMe', status_code: 200 } });
    expect(JSON.stringify(redactSecretsDeep(breadcrumb))).not.toContain(BOT_TOKEN.split(':')[1]);
  });
});
