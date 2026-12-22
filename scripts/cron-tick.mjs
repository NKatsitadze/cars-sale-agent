// Runs the hourly job once against a running app (local development, or by hand after deploy):
//   npm run cron:tick                  -> http://localhost:3000
//   npm run cron:tick https://<app>    -> the deployed app
import 'dotenv/config';

const appUrl = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const { CRON_SECRET } = process.env;
if (!CRON_SECRET) {
  console.error('CRON_SECRET is not set in .env');
  process.exit(1);
}

const response = await fetch(`${appUrl}/api/cron/tick`, { method: 'POST', headers: { Authorization: `Bearer ${CRON_SECRET}` } });
console.log(response.status, JSON.stringify(await response.json()));
if (!response.ok) process.exit(1);
