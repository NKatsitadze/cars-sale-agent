// Deployment: points the bot at the deployed webhook, with the secret Telegram must send back on every call.
//   node scripts/telegram-set-webhook.mjs https://your-app.vercel.app
import 'dotenv/config';

const [appUrl] = process.argv.slice(2);
const { TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET } = process.env;
if (!appUrl?.startsWith('https://') || !TELEGRAM_BOT_TOKEN || !TELEGRAM_WEBHOOK_SECRET) {
  console.error('Usage: node scripts/telegram-set-webhook.mjs https://<app> (with TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET in .env)');
  process.exit(1);
}

const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: `${appUrl.replace(/\/$/, '')}/api/telegram/webhook`,
    secret_token: TELEGRAM_WEBHOOK_SECRET,
    allowed_updates: ['message', 'callback_query'],
  }),
});
const reply = await response.json();
console.log(reply.ok ? `Webhook set to ${appUrl}/api/telegram/webhook` : `Failed: ${reply.error_code} ${reply.description}`);
