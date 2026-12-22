import { expect, test as setup } from '@playwright/test';

import { AUTH_STATE_PATH, seedSignedInSeller } from './helpers';

setup('sign in a fresh seller', async ({ page }) => {
  await seedSignedInSeller(page.context());
  await page.goto('/dashboard');

  await expect(page).toHaveURL(/\/dashboard$/);
  await page.context().storageState({ path: AUTH_STATE_PATH });
});
