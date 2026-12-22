import { expect, test, type Page } from '@playwright/test';

import { AUTH_STATE_PATH } from '../helpers';

test.use({ storageState: AUTH_STATE_PATH });

async function choose(page: Page, label: string, option: string) {
  await page.getByLabel(label).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}

async function fillCarByHand(page: Page) {
  await page.goto('/sell');
  await page.getByRole('button', { name: 'Fill in by hand instead' }).click();
  await page.getByLabel('Make').fill('Toyota');
  await page.getByLabel('Model').fill('Prius');
  await page.getByLabel('Year').fill('2015');
  await page.getByLabel('Mileage (km)').fill('180000');
  await choose(page, 'Fuel', 'Hybrid');
  await choose(page, 'Gearbox', 'Automatic');
  await page.getByRole('button', { name: 'Add a flaw' }).click();
  await page.getByLabel('What').fill('Scratch about 10 cm');
  await page.getByLabel('Where').fill('Rear bumper, left side');
  await page.getByRole('button', { name: 'Continue' }).click();
}

test.describe('Selling a car', () => {
  test('fills in by hand, publishes, and gets a link, QR code and printable sign without exposing the minimum', async ({ page }) => {
    await fillCarByHand(page);
    await page.getByLabel('Asking price').fill('10000');
    await page.getByLabel('Your lowest acceptable price').fill('9000');
    await page.getByLabel('Area for viewings').fill('Vake, Tbilisi');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Only you see this')).toBeVisible();
    await expect(page.getByText('9,000 USD')).toBeVisible();
    await page.getByRole('button', { name: 'Publish and get my link' }).click();

    await expect(page).toHaveURL(/\/dashboard\/listings\/[a-f0-9]{24}$/);
    await expect(page.getByText('Your car is live')).toBeVisible();
    await expect(page.getByLabel('Buyer link')).toHaveValue(/\/s\/[2-9a-hjkmnp-z]{10}$/);
    await expect(page.getByRole('img', { name: /QR code/ })).toBeVisible();
    expect(await page.content()).not.toContain('9,000');

    await page.getByRole('link', { name: 'Open the printable sign' }).click();
    await expect(page.getByText('FOR SALE')).toBeVisible();
    await expect(page.getByText('10,000 USD')).toBeVisible();

    await page.goto('/dashboard');
    await expect(page.getByRole('link', { name: /Toyota Prius 2015/ }).first()).toBeVisible();
  });

  test('will not continue with missing details', async ({ page }) => {
    await page.goto('/sell');
    await page.getByRole('button', { name: 'Fill in by hand instead' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Required').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: "Check your car's details" })).toBeVisible();
  });

  test('refuses a minimum above the asking price', async ({ page }) => {
    await fillCarByHand(page);
    await page.getByLabel('Asking price').fill('9000');
    await page.getByLabel('Your lowest acceptable price').fill('10000');
    await page.getByLabel('Area for viewings').fill('Vake');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText("Your minimum can't be higher than the asking price")).toBeVisible();
  });
});
