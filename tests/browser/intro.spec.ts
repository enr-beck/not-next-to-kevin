/* The intro of Soft Cap Games: runs once before the game and keeps all input to itself. */
import { expect, test, type Page } from '@playwright/test';
import { freePuzzle } from '../../src/puzzle.ts';
import type { Person } from '../../src/rules.ts';

const intro = (page: Page) => page.locator('#softcap-splash');
const welcome = (page: Page) => page.locator('#welcome');
const over = (page: Page) => page.waitForFunction(() => !softCapSplash.active);

/* The clock stands still, so that every test decides how much of the intro has passed. */
const visit = async (
  page: Page,
  { address = '/', saved = {} }: { address?: string; saved?: Record<string, unknown> } = {},
) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: new Date('2026-12-28T10:00:00') });
  await page.clock.pauseAt(new Date('2026-12-28T10:00:01'));
  await page.addInitScript((entries) => {
    /* The intro stays away from controlled browsers. */
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    for (const [key, value] of Object.entries(entries))
      localStorage[`not-next-to-kevin.${key}`] ??= JSON.stringify(value);
  }, saved);
  await page.goto(address);
  await expect(page.locator('.desk').first()).toBeAttached();
  return errors;
};

test('it ends by itself, then the welcome opens, and a reload does not repeat it', async ({
  page,
}) => {
  const errors = await visit(page);
  await expect(intro(page)).toBeVisible();
  await page.clock.runFor(3000);
  await expect(intro(page)).toBeVisible();
  await expect(welcome(page)).toBeHidden();
  /* Whatever is in the middle of the screen belongs to the intro. */
  const top = () => document.elementFromPoint(innerWidth / 2, innerHeight / 2)!.id;
  expect(await page.evaluate(top)).toBe('softcap-splash');
  await page.clock.runFor(600);
  await expect(intro(page)).toHaveCount(0);
  await expect(welcome(page)).toBeVisible();

  await page.reload();
  await expect(page.locator('.desk').first()).toBeVisible();
  await expect(intro(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a reload in the middle of it does not lose the welcome', async ({ page }) => {
  await visit(page);
  await expect(intro(page)).toBeVisible();
  await page.reload();
  await expect(welcome(page)).toBeVisible();
  await expect(intro(page)).toHaveCount(0);
});

test('a click that skips it does not reach the game', async ({ page }) => {
  const puzzle = freePuzzle('easy', 1);
  await visit(page, { address: '/#free3-easy-1', saved: { seenRules: true } });
  await page.clock.runFor(400);
  /* Right on top of someone who could be picked */
  const face = page.locator(`#tray [data-who="${puzzle.staff[0]}"]`);
  await face.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await face.boundingBox())!;
  await page.mouse.click(x + width / 2, y + height / 2);
  await page.clock.runFor(400);
  await over(page);
  await expect(intro(page)).toHaveCount(0);
  await expect(page.locator('[aria-pressed="true"]')).toHaveCount(0);
  await page.mouse.click(x + width / 2, y + height / 2);
  await expect(page.locator('[aria-pressed="true"]').first()).toBeVisible();
});

for (const key of ['Enter', 'Space', 'Escape'])
  test(`${key} skips it and does nothing in the welcome, even when held`, async ({ page }) => {
    await visit(page);
    await page.clock.runFor(400);
    await page.keyboard.down(key);
    await page.clock.runFor(400);
    await over(page);
    await expect(welcome(page)).toBeVisible();
    await page.keyboard.down(key);
    await page.keyboard.down(key);
    await page.keyboard.up(key);
    await expect(welcome(page)).toBeVisible();
    await expect(page.locator('#weekday')).toHaveText('Montag, 28.12.2026');
    /* Pressed again, the key works as usual. */
    await page.keyboard.press(key);
    await expect(welcome(page)).toBeHidden();
  });

test('a saved game continues behind it, but its time stands still', async ({ page }) => {
  const puzzle = freePuzzle('easy', 1);
  const [first, second] = puzzle.staff as [Person, Person];
  const id = 'v1.free3-easy-1';
  const game = { seats: { [first]: puzzle.seats[first] }, won: false, seconds: 60, results: [] };
  await visit(page, { address: '/#free3-easy-1', saved: { seenRules: true, [id]: game } });
  await expect(page.locator('.taken')).toHaveCount(1);
  await page.clock.runFor(3500);
  await over(page);
  await page.locator(`#tray [data-who="${second}"]`).click();
  await page.locator(`[data-cell="${puzzle.seats[second]}"]`).click();
  const seconds = () =>
    page.evaluate((key) => JSON.parse(localStorage[`not-next-to-kevin.${key}`]).seconds, id);
  expect(await seconds()).toBe(60);
  await page.clock.runFor(5000);
  expect(await seconds()).toBe(65);
});
