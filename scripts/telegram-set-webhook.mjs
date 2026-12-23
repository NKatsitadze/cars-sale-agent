// Deployment: points the bot at the deployed webhook, with the secret Telegram must send back on every call.
//   node scripts/telegram-set-webhook.mjs https://your-app.vercel.app
// Then reads back what Telegram stored, so a typo in the URL or a failing endpoint shows up at once.
import 'dotenv/config';

const [appUrl] = process.argv.slice(2);
const { TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET } = process.env;
if (!appUrl?.startsWith('https://') || !TELEGRAM_BOT_TOKEN || !TELEGRAM_WEBHOOK_SECRET) {
  console.error('Usage: node scripts/telegram-set-webhook.mjs https://<app> (with TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET in .env)');
  process.exit(1);
}

const baseUrl = appUrl.replace(/\/$/, '');
const webhookUrl = `${baseUrl}/api/telegram/webhook`;
const callTelegram = async (method, body) => {
  const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });
  return response.json();
};

// Telegram accepts any https URL, so check the app answers first: a failure here usually means a mistyped domain.
const ready = await fetch(`${baseUrl}/api/ready`).catch(() => null);
if (!ready?.ok) {
  console.error(`Warning: ${baseUrl}/api/ready answered ${ready ? ready.status : 'nothing'}, not 200. Check the URL.`);
}

const reply = await callTelegram('setWebhook', {
  url: webhookUrl,
  secret_token: TELEGRAM_WEBHOOK_SECRET,
  allowed_updates: ['message', 'callback_query'],
});
if (!reply.ok) {
  console.error(`Failed: ${reply.error_code} ${reply.description}`);
  process.exit(1);
}

const { result: info } = await callTelegram('getWebhookInfo');
console.log(`Webhook now points to: ${info.url}`);
console.log(`Updates waiting: ${info.pending_update_count}`);
if (info.last_error_message) {
  const when = new Date(info.last_error_date * 1000).toISOString();
  console.log(`Last delivery error (${when}): ${info.last_error_message}`);
}
if (info.url !== webhookUrl) {
  console.error('Telegram stored a different URL than the one sent.');
  process.exit(1);
}
