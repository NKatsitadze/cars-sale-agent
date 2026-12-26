import { expect, type BrowserContext, type Page } from '@playwright/test';
import Redis from 'ioredis';
import { SignJWT } from 'jose';
import { MongoClient, ObjectId } from 'mongodb';

/** Signed-in browser state written by auth.setup.ts and reused by specs that need a session. */
export const AUTH_STATE_PATH = 'playwright/.auth/user.json';

const SESSION_IDLE_TTL_SECONDS = 60 * 60 * 24 * 7;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`[E2E] ${name} is not set`);
  return value;
}

/**
 * Sellers sign in by pressing Start in the Telegram bot, which a browser test can't do. So the test writes what a
 * finished Telegram sign-in leaves behind: a seller in Mongo, a session in Redis, and the signed session cookie.
 */
export async function seedSignedInSeller(context: BrowserContext): Promise<void> {
  const telegramUserId = Date.now() * 1_000 + Math.floor(Math.random() * 1_000);
  const mongo = new MongoClient(requireEnv('MONGO_URL'));
  const redis = new Redis({ host: process.env.REDIS_HOST ?? 'localhost', port: Number(process.env.REDIS_PORT ?? 6379) });
  try {
    const now = new Date();
    const { insertedId } = await mongo
      .db(requireEnv('MONGO_DB_NAME'))
      .collection('users')
      .insertOne({ name: 'E2E Seller', telegramUserId, telegramChatId: telegramUserId, role: 'user', createdAt: now, updatedAt: now });

    const sessionId = crypto.randomUUID().replaceAll('-', '');
    const user = { id: insertedId.toString(), name: 'E2E Seller', role: 'user' };
    await redis.set(`session:${sessionId}`, JSON.stringify({ sessionId, user, createdAt: Date.now() }), 'EX', SESSION_IDLE_TTL_SECONDS);

    const token = await new SignJWT({ sessionId })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1d')
      .sign(new TextEncoder().encode(requireEnv('JWT_SECRET')));
    await context.addCookies([{ name: 'accessToken', value: token, url: requireEnv('BASE_URL'), httpOnly: true, sameSite: 'Lax' }]);
  } finally {
    await mongo.close();
    redis.disconnect();
  }
}

const SLUG_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';

/** Writes a published car (and its floor, apart) straight to Mongo, for buyer-side specs. Returns its slug. */
export async function seedListing(overrides: Record<string, unknown> = {}): Promise<string> {
  const slug = Array.from({ length: 10 }, () => SLUG_ALPHABET[Math.floor(Math.random() * SLUG_ALPHABET.length)]).join('');
  const mongo = new MongoClient(requireEnv('MONGO_URL'));
  try {
    const db = mongo.db(requireEnv('MONGO_DB_NAME'));
    const now = new Date();
    const { insertedId } = await db.collection('listings').insertOne({
      sellerId: new ObjectId(), slug, status: 'active', style: 'eager', askingPrice: 10_000, currency: 'USD', dealType: 'inspection',
      car: { make: 'Toyota', model: 'Prius', year: 2015, mileageKm: 180_000, fuel: 'hybrid', gearbox: 'automatic', engine: '1.8', bodyType: '', color: 'white' },
      highlights: ['New tyres in 2025'], flaws: [{ description: 'Scratch about 10 cm', location: 'rear bumper, left side' }],
      facts: [{ topic: 'Accidents', detail: 'No accidents' }], trades: { allowed: false, rules: '' },
      viewing: [{ days: 'weekends', from: '11:00', to: '18:00' }], meetingArea: 'Vake, Tbilisi', originalListingUrl: '',
      confirmedAt: now, createdAt: now, updatedAt: now, ...overrides,
    });
    await db.collection('listing_floors').insertOne({ listingId: insertedId, floorPrice: 9_000, updatedAt: now });
    return slug;
  } finally {
    await mongo.close();
  }
}

/** Publishes a minimal car by hand and returns its buyer link path (/s/<slug>). */
export async function publishCar(page: Page): Promise<string> {
  await page.goto('/sell');
  await page.getByRole('button', { name: 'Fill in by hand instead' }).click();
  await page.getByLabel('Make').fill('Honda');
  await page.getByLabel('Model').fill('Fit');
  await page.getByLabel('Year').fill('2013');
  await page.getByLabel('Mileage (km)').fill('140000');
  for (const [label, option] of [['Fuel', 'Petrol'], ['Gearbox', 'Automatic']] as const) {
    await page.getByLabel(label).click();
    await page.getByRole('option', { name: option, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Asking price').fill('6000');
  await page.getByLabel('Your lowest acceptable price').fill('5500');
  await page.getByLabel('Area for viewings').fill('Saburtalo');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Publish and get my link' }).click();
  await expect(page).toHaveURL(/\/dashboard\/listings\/[a-f0-9]{24}\?published=1$/);
  return new URL(await page.getByLabel('Buyer link').inputValue()).pathname;
}

/** What the agent logs when a listing doesn't answer a buyer's question. */
export async function seedUnansweredQuestions(buyerPath: string, asked: string[]): Promise<void> {
  const mongo = new MongoClient(requireEnv('MONGO_URL'));
  try {
    const db = mongo.db(requireEnv('MONGO_DB_NAME'));
    const listing = await db.collection('listings').findOne({ slug: buyerPath.split('/').at(-1) });
    await db.collection('unanswered_questions').insertMany(asked.map((question) => ({ listingId: listing?._id, question, createdAt: new Date() })));
  } finally {
    await mongo.close();
  }
}
