/* Taking the progress to another device with a code */
import { expect, test, type Browser, type Page } from '@playwright/test';
import de from '../../src/lang/de.ts';
import en from '../../src/lang/en.ts';
import { puzzleOf } from '../../src/puzzle.ts';
import { STYLES } from '../../src/styles.ts';

const TODAY = '2026-12-28';
const { transfer } = de;
const puzzle = puzzleOf(TODAY);

/* Opens the game with these saves. They stay as they are after a reload. */
async function visit(page: Page, saved: Record<string, unknown> = {}) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: new Date(`${TODAY}T10:00:00`) });
  await page.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries))
      localStorage[`not-next-to-kevin.${key}`] ??= JSON.stringify(value);
  }, saved);
  await page.goto('/');
  return errors;
}
const won = { won: true, onTime: true, seconds: 95, hints: 0, results: [[true]] };
const played = {
  seenRules: true,
  style: 'clay',
  'v1.2026-12-26': won,
  'v1.2026-12-27': won,
  [`v1.${TODAY}`]: { ...won, seats: puzzle.seats },
};
const openTransfer = async (page: Page) => {
  await page.locator('#open-calendar').click();
  await page.locator('#to-transfer').click();
  await expect(page.locator('#transfer')).toBeVisible();
  await expect(page.locator('#calendar')).toBeHidden();
};
async function codeOf(browser: Browser, saved: Record<string, unknown>) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await visit(page, saved);
  await openTransfer(page);
  const code = await page.locator('#code').inputValue();
  await context.close();
  return code;
}
const take = async (page: Page, code: string) => {
  await page.locator('#pasted').fill(code);
  await page.locator('#take-code').click();
};

test('a new device takes over everything on the first visit', async ({ page, browser }) => {
  const code = await codeOf(browser, played);
  const errors = await visit(page);
  await page.locator('#bring-progress').click();
  await expect(page.locator('#welcome')).toBeHidden();
  /* There is nothing to take along from here yet. */
  await expect(page.locator('#code')).toHaveCount(0);

  await take(page, code.slice(0, -9));
  await expect(page.locator('#transfer-status')).toHaveText(transfer.wrong);
  await take(page, code);
  await expect(page.locator('#transfer-status')).toHaveText(transfer.taken(3));
  await expect(page.locator('#code')).toHaveValue(code);
  await expect(page.locator('html')).toHaveAttribute('data-style', 'clay');
  await page.locator('#transfer form button').click();

  /* The puzzle of today is solved here too, with everyone at their desks. */
  for (let reloaded = 0; reloaded < 2; reloaded++) {
    await expect(page.locator('.taken')).toHaveCount(puzzle.staff.length);
    await expect(page.locator(`[data-cell="${puzzle.seats.kevin}"]`)).toContainText('Kevin');
    await expect(page.locator('#check')).toHaveText(de.share);
    await page.reload();
  }
  await page.locator('#open-calendar').click();
  await expect(page.locator('#calendar dd')).toHaveText(['3', '1:35', '3']);
  expect(errors).toEqual([]);
});

test('what is better here stays', async ({ page, browser }) => {
  const code = await codeOf(browser, { ...played, 'v1.2026-12-26': { ...won, hints: 2 } });
  const errors = await visit(page, {
    seenRules: true,
    style: 'pen',
    language: 'en',
    'v1.2026-12-26': { ...won, seconds: 200 },
    [`v1.${TODAY}`]: { seats: { kevin: puzzle.seats.kevin }, seconds: 10 },
  });
  await expect(page.locator('.taken')).toHaveCount(1);
  await openTransfer(page);
  await take(page, code);
  await expect(page.locator('#transfer-status')).toHaveText(en.transfer.taken(2));
  await expect(page.locator('html')).toHaveAttribute('data-style', 'pen');
  const day = await page.evaluate(() => localStorage['not-next-to-kevin.v1.2026-12-26']);
  expect(JSON.parse(day)).toMatchObject({ seconds: 200, hints: 0 });
  await take(page, code);
  await expect(page.locator('#transfer-status')).toHaveText(en.transfer.nothing);
  await page.locator('#transfer form button').click();
  await expect(page.locator('.taken')).toHaveCount(puzzle.staff.length);
  expect(errors).toEqual([]);
});

test('the code can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await visit(page, played);
  await openTransfer(page);
  await page.locator('#copy-code').click();
  await expect(page.locator('#copy-code')).toHaveText(de.copied);
  const code = await page.locator('#code').inputValue();
  expect(code).toMatch(/^KEVIN1-/);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
});

test('the window fits in every style', async ({ page }) => {
  await visit(page, played);
  for (const style of STYLES) {
    await page.evaluate((id) => {
      localStorage['not-next-to-kevin.style'] = JSON.stringify(id);
    }, style);
    await page.reload();
    await openTransfer(page);
    const dialog = page.locator('#transfer');
    expect(await dialog.evaluate((d) => d.scrollWidth > d.clientWidth), style).toBe(false);
    for (const button of await dialog.locator('button').all())
      expect((await button.boundingBox())!.height, style).toBeGreaterThanOrEqual(44);
  }
});
