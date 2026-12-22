const PATTERNS: Array<[RegExp, string]> = [
  // Telegram Bot API URLs carry the token in the path: /bot<id>:<secret>/method
  [/bot\d{5,}:[A-Za-z0-9_-]{20,}/g, 'bot[redacted]'],
  [/sk-ant-[A-Za-z0-9_-]{10,}/g, 'sk-ant-[redacted]'],
  // API keys passed as query or form fields (sender.ge's legacy GET URL, for one)
  [/\b(apikey|api_key|key|token|secret)=[^&\s"']+/gi, '$1=[redacted]'],
];

/** Removes API keys and tokens from text before it leaves the server (error reports, breadcrumbs, spans). */
export function redactSecrets(text: string): string {
  return PATTERNS.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), text);
}

/** The same for any JSON-safe value (a Sentry event, breadcrumb or span): returns a redacted copy. */
export function redactSecretsDeep<T>(value: T): T {
  return JSON.parse(redactSecrets(JSON.stringify(value))) as T;
}
