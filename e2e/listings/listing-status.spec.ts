import { expect, test, type Page } from '@playwright/test';

import { AUTH_STATE_PATH } from '../helpers';

test.use({ storageState: AUTH_STATE_PATH });

/** Publishes a minimal car by hand and returns its buyer link path (/s/<slug>). */
async function publishCar(page: Page): Promise<string> {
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

test.describe("A car's status", () => {
  test('pauses and resumes from the dashboard, and the buyer page follows', async ({ page }) => {
    const buyerPath = await publishCar(page);
    await expect(page.getByText('Deals and offers')).toBeVisible();
    await expect(page.getByText('No deals yet.')).toBeVisible();

    await page.getByRole('button', { name: 'Pause' }).click();
    await expect(page.getByText(/Paused: buyers can see the car/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();

    await page.goto(buyerPath);
    await expect(page.getByText('The seller has paused this listing for now.')).toBeVisible();
    await expect(page.getByPlaceholder('This chat is closed')).toBeDisabled();

    await page.goBack();
    await page.getByRole('button', { name: 'Resume' }).click();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  });

  test('asks before marking a car sold, then closes it for good', async ({ page }) => {
    const buyerPath = await publishCar(page);

    await page.getByRole('button', { name: 'Mark as sold' }).click();
    await expect(page.getByRole('alertdialog')).toContainText("This can't be undone.");
    await page.getByRole('alertdialog').getByRole('button', { name: 'Mark as sold' }).click();

    await expect(page.getByText('Sold. Your link shows the car as sold.')).toBeVisible();
    await expect(page.getByLabel('Buyer link')).toHaveCount(0);
    await page.goto(buyerPath);
    await expect(page.getByText('This car has been sold.')).toBeVisible();
  });

  test('deletes a car and everything about it, after asking', async ({ page }) => {
    const buyerPath = await publishCar(page);

    await page.getByRole('button', { name: 'Delete this car and its data' }).click();
    await expect(page.getByRole('alertdialog')).toContainText("buyers' numbers");
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    expect((await page.goto(buyerPath))?.status()).toBe(404);
  });
});
