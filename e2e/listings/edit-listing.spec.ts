import { expect, test } from '@playwright/test';

import { AUTH_STATE_PATH, publishCar, seedUnansweredQuestions } from '../helpers';

test.use({ storageState: AUTH_STATE_PATH });

test.describe('Editing a published car', () => {
  test('changes the price, minimum and flaws at the same link, and never shows buyers the minimum', async ({ page }) => {
    const buyerPath = await publishCar(page);
    await page.getByRole('link', { name: 'Edit', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Edit your Honda Fit 2013' })).toBeVisible();
    await expect(page.getByLabel('Your lowest acceptable price')).toHaveValue('5500');

    await page.getByLabel('Asking price').fill('5800');
    await page.getByLabel('Your lowest acceptable price').fill('5250');
    await page.getByRole('button', { name: 'Add a flaw' }).click();
    await page.getByLabel('What', { exact: true }).fill('Cracked fog lamp');
    await page.getByLabel('Where', { exact: true }).fill('Front, left side');
    await page.getByRole('button', { name: 'Save changes' }).click();

    await expect(page.getByRole('heading', { name: 'Changes saved' })).toBeVisible();
    await expect(page.getByText('it is out of date: print a new one below')).toBeVisible();
    await expect(page.getByText('5,800 USD').first()).toBeVisible();
    expect(new URL(await page.getByLabel('Buyer link').inputValue()).pathname).toBe(buyerPath);
    expect(await page.content()).not.toMatch(/5,?250/);

    await page.goto(buyerPath);
    await expect(page.getByText('5,800 USD').first()).toBeVisible();
    await expect(page.getByText('Cracked fog lamp').first()).toBeVisible();
    expect(await page.content()).not.toMatch(/5,?250|5,?500|termsId|revision/);

    // A second edit starts from the saved values and works too.
    await page.goBack();
    await page.getByRole('link', { name: 'Edit', exact: true }).click();
    await expect(page.getByLabel('Your lowest acceptable price')).toHaveValue('5250');
    await page.getByLabel('Area for viewings').fill('Gldani');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Buyers see them now, at the same link.', { exact: true })).toBeVisible();
  });

  test("answers a buyer's question, which then leaves the list; a removed answer stays asked", async ({ page }) => {
    const buyerPath = await publishCar(page);
    await seedUnansweredQuestions(buyerPath, ['Are there spare keys?', 'Has it been in an accident?']);
    await page.reload();
    await page.getByRole('link', { name: 'Add answers' }).click();

    await page.getByRole('button', { name: 'Are there spare keys?' }).click();
    await expect(page.getByLabel('Answer')).toBeFocused();
    await page.keyboard.type('Yes, two keys');
    await page.getByRole('button', { name: 'Has it been in an accident?', exact: true }).click();
    await page.getByRole('button', { name: 'Remove Has it been in an accident?' }).click();
    await expect(page.getByRole('button', { name: 'Has it been in an accident?', exact: true })).toBeVisible();
    await page.getByLabel('Topic').fill('Spare keys');
    await page.getByRole('button', { name: 'Save changes' }).click();

    await expect(page.getByRole('heading', { name: 'Changes saved' })).toBeVisible();
    await expect(page.getByText('“Has it been in an accident?”')).toBeVisible();
    await expect(page.getByText('“Are there spare keys?”')).toHaveCount(0);
    await page.goto(buyerPath);
    await expect(page.getByText('Yes, two keys').first()).toBeVisible();
  });

  test('checks the form, and asks before throwing changes away', async ({ page }) => {
    await publishCar(page);
    await page.getByRole('link', { name: 'Edit', exact: true }).click();
    await page.getByLabel('Your lowest acceptable price').fill('7000');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText("Your minimum can't be higher than the asking price")).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Keep editing' }).click();
    await expect(page.getByLabel('Your lowest acceptable price')).toHaveValue('7000');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Discard changes' }).click();
    await expect(page).toHaveURL(/\/dashboard\/listings\/[a-f0-9]{24}$/);

    await page.getByRole('link', { name: 'Edit', exact: true }).click();
    await expect(page.getByLabel('Your lowest acceptable price')).toHaveValue('5500');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  });

  test('refuses an edit from an old tab, and any edit of a sold car', async ({ page, context }) => {
    await publishCar(page);
    const carUrl = page.url().split('?')[0] ?? '';
    const oldTab = await context.newPage();
    for (const tab of [page, oldTab]) await tab.goto(`${carUrl}/edit`);

    await page.getByLabel('Asking price').fill('5900');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByRole('heading', { name: 'Changes saved' })).toBeVisible();
    await oldTab.getByLabel('Asking price').fill('9999');
    await oldTab.getByRole('button', { name: 'Save changes' }).click();
    await expect(oldTab.getByText('This car was changed somewhere else.')).toBeVisible();

    await page.getByRole('button', { name: 'Mark as sold' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Mark as sold' }).click();
    await expect(page.getByText('Sold. Your link shows the car as sold.')).toBeVisible();
    await expect(page.getByText('5,900 USD').first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Edit', exact: true })).toHaveCount(0);
    await page.goto(`${carUrl}/edit`);
    await expect(page).toHaveURL(carUrl);
  });
});
