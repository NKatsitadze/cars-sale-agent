// Local development only: Telegram can't reach localhost, so this fetches the bot's updates (long polling) and posts
// each one to the app's real webhook route, with the webhook secret, exactly as Telegram would in production.
//   npm run dev            (in one terminal)
//   npm run telegram:poll  (in another)
// It removes any webhook first, because Telegram refuses polling while a webhook is set.
import 'dotenv/config';

const { TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, NEXT_PUBLIC_APP_URL = 'http://localhost:3000' } = process.env;
if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_WEBHOOK_SECRET) {
  console.error('Set TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET in .env first.');
  process.exit(1);
}

const api = async (method, body) => {
  const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const reply = await response.json();
  if (!reply.ok) throw new Error(`${method} failed: ${reply.error_code} ${reply.description}`);
  return reply.result;
};

await api('deleteWebhook', { drop_pending_updates: false });
const me = await api('getMe', {});
console.log(`Polling @${me.username} → ${NEXT_PUBLIC_APP_URL}/api/telegram/webhook (Ctrl+C to stop)`);

let offset = 0;
for (;;) {
  try {
    const updates = await api('getUpdates', { offset, timeout: 30, allowed_updates: ['message', 'callback_query'] });
    for (const update of updates) {
      offset = update.update_id + 1;
      const response = await fetch(`${NEXT_PUBLIC_APP_URL}/api/telegram/webhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': TELEGRAM_WEBHOOK_SECRET },
        body: JSON.stringify(update),
      });
      const kind = update.callback_query ? 'button' : update.message?.contact ? 'contact' : 'message';
      console.log(`update ${update.update_id} (${kind}) → ${response.status} ${await response.text()}`);
    }
  } catch (error) {
    console.error(String(error));
    await new Promise((resolve) => setTimeout(resolve, 3_000));
  }
}
