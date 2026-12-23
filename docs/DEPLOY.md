# Deploying Car Sales Agent

Free tiers only: **Vercel** (the app), **MongoDB Atlas** (database), **Upstash** (Redis). Vercel's free plan is for
non-commercial use, which fits a portfolio; a real launch needs Vercel Pro. About 30 minutes.

Keep every key and password out of chats, screenshots and git: paste them only into the services' own settings pages.

## 1. MongoDB Atlas (database)

1. Sign up at [cloud.mongodb.com](https://cloud.mongodb.com) and create a **free M0** cluster. Provider AWS, region
   **Frankfurt (eu-central-1)**.
2. **Database Access** → add a database user with a password (use the generated one) and the "Read and write to any
   database" role.
3. **Network Access** → add `0.0.0.0/0` ("allow access from anywhere"). Vercel has no fixed IP addresses; the database
   password still protects it.
4. **Connect → Drivers** → copy the connection string (`mongodb+srv://<user>:<password>@…mongodb.net/…`) and put the
   password into it. This is `MONGO_URL`.

## 2. Upstash (Redis)

1. Sign up at [upstash.com](https://upstash.com) → **Create database** (Redis), region **Frankfurt (eu-central-1)**,
   free plan.
2. On the database page, under **Connect**, note the **endpoint** (`…upstash.io`), **port** (6379) and **password**.
   TLS is always on.

## 3. Vercel (the app)

1. Sign up at [vercel.com](https://vercel.com) with GitHub → **Add New → Project** → import `NKatsitadze/cars-sale-agent`.
   Framework: Next.js (detected). Don't deploy yet: open **Environment Variables** first.
2. Add these (Production):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_APP_URL` | `https://<project-name>.vercel.app` (the URL Vercel shows for the project) |
| `JWT_SECRET` | a new random value: `openssl rand -hex 32` |
| `MONGO_URL` | the Atlas connection string |
| `MONGO_DB_NAME` | `car_sales_agent` |
| `REDIS_HOST` | the Upstash endpoint, without `https://` |
| `REDIS_PORT` | `6379` |
| `REDIS_USER` | `default` |
| `REDIS_PASSWORD` | the Upstash password |
| `REDIS_TLS` | `true` |
| `CAR_AGENT_ANTHROPIC_API_KEY` | from your local `.env` |
| `TELEGRAM_BOT_TOKEN` | from your local `.env` |
| `TELEGRAM_WEBHOOK_SECRET` | from your local `.env` (must match it, see step 4) |
| `CRON_SECRET` | from your local `.env` (also goes to GitHub, step 5) |
| `SENDER_GE_API_KEY` | later, once the sender.ge account exists (until then the SMS option is hidden) |

3. **Settings → Functions → Function Region** → **Frankfurt (fra1)**, close to the database and to Georgia.
4. **Deploy.** Then open `https://<project-name>.vercel.app/api/ready`: it should say Mongo and Redis are up.

## 4. Telegram webhook

From the project folder on your computer (it uses the token and secret in your local `.env`):

```bash
npm run telegram:set-webhook https://<project-name>.vercel.app
```

It prints the URL Telegram now uses and any delivery error. Check that the URL is your app's domain, spelled exactly:
a one-letter typo is accepted by Telegram, but every update then gets a 404 and the bot stays silent.

From now on Telegram delivers the bot's updates to the deployed app, so `npm run telegram:poll` (local development)
stops receiving them. To develop locally with the bot again, remove the webhook:
`curl "https://api.telegram.org/bot<token>/deleteWebhook"`, and set it again before going back to production.

## 5. GitHub: the hourly job

Repository → **Settings → Secrets and variables → Actions**:
- **Variables** → `APP_URL` = `https://<project-name>.vercel.app`
- **Secrets** → `CRON_SECRET` = the same value as in Vercel

Then **Actions → Hourly tick → Run workflow** once: it should finish green (the job expires old deals, sends
"still for sale?" check-ins and pauses unanswered links).

## 6. Spending limit

[console.anthropic.com](https://console.anthropic.com) → **Settings → Limits**: set a monthly spend limit for the
workspace of the `CAR_AGENT_ANTHROPIC_API_KEY` (for example $10). The app also caps chat messages (2,000 a day),
listing reads (300 a day) and SMS (100 a day) on its own.

## 7. Check it works

1. Open the site → **Sell a car** → sign in with Telegram → publish a car (a few photos and a short ad text).
2. Open the buyer link in a private window → ask a question → make an offer → verify with Telegram.
3. Agree a price and a viewing time: the deal should arrive in your Telegram chat with the bot. Tap **In progress**:
   the buyer's chat should show it.

If something fails, Vercel → the deployment → **Logs** shows each request with its status.
