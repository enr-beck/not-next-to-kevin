/* The logo of Soft Cap Games before the start screen. In all other tests it stays away, because the browser is controlled. */
import { expect, test } from '@playwright/test';

const splash = (page) => page.locator('#softcap-splash');
const visitAsPlayer = async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'webdriver', { get: () => false }),
  );
  await page.goto('./');
};

test('The logo runs once per session and ends by itself', async ({ page }) => {
  await visitAsPlayer({ page });
  await expect(splash(page)).toBeVisible();
  await expect(splash(page)).toHaveCount(0);
  await page.reload();
  await page.evaluate(() => window.softCapSplash.done);
  await expect(splash(page)).toHaveCount(0);
});

test('The introduction is only offered after the logo', async ({ page }) => {
  await visitAsPlayer({ page });
  await expect(splash(page)).toBeVisible();
  /* the game is already there behind it */
  await expect(page.locator('.desk').first()).toBeAttached();
  await expect(page.locator('#welcome')).toBeHidden();
  await page.waitForTimeout(400);
  await splash(page).click();
  await expect(page.locator('#welcome')).toBeVisible({ timeout: 1500 });
  await expect(splash(page)).toHaveCount(0);
});
