import { vi } from 'vitest';

// The eval gets its own database, so it never touches development data. Set before .env is read (it doesn't override).
process.env.MONGO_DB_NAME = 'car_sales_agent_eval';
await import('dotenv/config');

/** What the app tried to send in Telegram: deal messages to the seller and notices to buyers. Nothing is really sent. */
export type TelegramOutboxEntry = { chatId: number; text: string };
const outbox: TelegramOutboxEntry[] = [];
(globalThis as { evalTelegramOutbox?: TelegramOutboxEntry[] }).evalTelegramOutbox = outbox;

vi.mock('@/shared/lib/telegram', () => {
  let nextId = 1;
  return {
    telegram: {
      sendMessage: vi.fn(async (chatId: number, text: string) => {
        outbox.push({ chatId, text });
        nextId += 1;
        return nextId;
      }),
      editMessageText: vi.fn(),
      editMessageReplyMarkup: vi.fn(),
      answerCallbackQuery: vi.fn(),
      getUsername: vi.fn(async () => 'eval_bot'),
    },
  };
});

vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), init: vi.fn() }));

// EVAL_FAKE=1: scripted replies instead of Claude, to check the harness for free.
if (process.env.EVAL_FAKE === '1') {
  const { createFakeClaude } = await import('./fake-claude');
  const fake = createFakeClaude();
  vi.doMock('@/shared/lib/anthropic', () => ({ anthropic: { get: () => fake } }));
}
