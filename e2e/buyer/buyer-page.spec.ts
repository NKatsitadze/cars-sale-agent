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

  test('a suggested question fills the message box without sending it', async ({ page }) => {
    await page.goto(`/s/${await seedListing()}`);
    await page.getByRole('button', { name: 'When can I see it?' }).click();

    await expect(page.getByLabel('Your message')).toHaveValue('When can I see it?');
    await expect(page.getByRole('button', { name: 'When can I see it?' })).toBeVisible();
  });

  test('on a phone, the car comes first and a bar opens the chat full screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/s/${await seedListing()}`);
    await expect(page.getByLabel('Your message')).toBeHidden();

    await page.getByRole('button', { name: 'Ask or make an offer' }).click();
    const chat = page.getByRole('dialog');
    await expect(chat.getByRole('region', { name: 'Chat about this car' }).getByText(/not the seller/)).toBeVisible();
    await expect(chat.getByLabel('Your message')).toBeEnabled();

    await chat.getByRole('button', { name: 'Back to the car' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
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
