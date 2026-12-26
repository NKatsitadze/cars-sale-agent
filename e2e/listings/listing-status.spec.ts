import { expect, test } from '@playwright/test';

import { AUTH_STATE_PATH, publishCar } from '../helpers';

test.use({ storageState: AUTH_STATE_PATH });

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
