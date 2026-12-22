import { expect, test } from '@playwright/test';

import { seedListing } from '../helpers';

// No messages are sent here: every chat message is a paid model call. The agent is covered by unit tests and evals.
test.describe('Buyer page', () => {
  test('shows the car, its flaws and the chat, with no floor or negotiation style anywhere in the page', async ({ page }) => {
    const slug = await seedListing();
    await page.goto(`/s/${slug}`);

    await expect(page.getByRole('heading', { name: 'Toyota Prius 2015' })).toBeVisible();
    await expect(page.getByText('10,000 USD').first()).toBeVisible();
    await expect(page.getByText('Scratch about 10 cm')).toBeVisible();
    await expect(page.getByText(/not the seller/)).toBeVisible();
    await expect(page.getByText(/Never pay in advance/)).toBeVisible();
    await expect(page.getByText(/I can answer questions about this Toyota Prius 2015/)).toBeVisible();
    await expect(page.getByLabel('Your message')).toBeEnabled();

    const html = await page.content();
    expect(html).not.toMatch(/9,000|9000/);
    expect(html).not.toContain('eager');
  });

  test('a sold car shows the car but takes no messages', async ({ page }) => {
    const slug = await seedListing({ status: 'sold' });
    await page.goto(`/s/${slug}`);

    await expect(page.getByText('This car has been sold.')).toBeVisible();
    // The placeholder changes only once the chat has loaded, so this can't pass on the server-rendered page alone.
    await expect(page.getByPlaceholder('This chat is closed')).toBeDisabled();
  });

  test('links to the privacy page, which explains what is kept and for how long', async ({ page }) => {
    await page.goto(`/s/${await seedListing()}`);
    await page.getByRole('link', { name: 'How your data is handled' }).click();

    await expect(page.getByRole('heading', { name: 'Privacy and how the assistant works' })).toBeVisible();
    await expect(page.getByText(/deleted 30 days after your last message/)).toBeVisible();
    await expect(page.getByText(/never shown to buyers or to the AI/)).toBeVisible();
  });

  test('an unknown link is a 404', async ({ page }) => {
    const response = await page.goto('/s/zzzzzzzzzz');

    expect(response?.status()).toBe(404);
  });
});
