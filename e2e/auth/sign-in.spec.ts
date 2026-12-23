import { expect, test } from '@playwright/test';

import { seedSignedInSeller } from '../helpers';

test.describe('Sign in', () => {
  test('offers Telegram sign-in only', async ({ page }) => {
    await page.goto('/sign-in');

    await expect(page).toHaveTitle(/^Sign in · /);
    await expect(page.getByRole('heading', { name: 'Sign in to sell your car' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue with Telegram' })).toBeVisible();
    await expect(page.getByLabel('Password')).toHaveCount(0);
  });

  test('sends a signed-out visitor from a protected page to sign-in', async ({ page }) => {
    await page.goto('/sell');

    await expect(page).toHaveURL(/\/sign-in\?callbackUrl=%2Fsell/);
  });

  test('keeps a signed-in seller away from sign-in, and signs out', async ({ page }) => {
    await seedSignedInSeller(page.context());

    await page.goto('/sign-in');
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.getByRole('button', { name: 'Account menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/sign-in$/);
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/sign-in/);
  });
});
