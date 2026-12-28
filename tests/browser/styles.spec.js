/* The art styles: they change how the game looks, and nothing else. */
import { expect, test } from '@playwright/test';
import { puzzleOf } from '../../src/puzzle.js';

const DAY = '2026-12-28';
const { staff, seats } = puzzleOf(DAY);

const start = async (page) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: new Date(`${DAY}T10:00:00`) });
  await page.goto('/');
  await page.locator('#rules button').click();
  return errors;
};
const choose = async (page, style) => {
  await page.locator('#open-styles').click();
  await page.locator(`[data-style-id="${style}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('data-style', style);
};
const seat = async (page, who) => {
  await page.locator(`#tray [data-who="${who}"]`).click();
  await page.locator(`[data-cell="${seats[who]}"]`).click();
};
const kevin = (page) => page.locator('#wishes [data-who="kevin"] svg').innerHTML();

for (const style of ['classic', 'collage'])
  test(`${style}: keeps the game, stays after a reload and can be solved`, async ({ page }) => {
    const errors = await start(page);
    await expect(page.locator('html')).toHaveAttribute('data-style', 'pen');
    const before = await kevin(page);
    await seat(page, staff[0]);
    await choose(page, style);
    expect(await kevin(page)).not.toBe(before);
    await expect(page.locator('.taken')).toHaveCount(1);
    await expect(page.locator('#title')).toHaveAccessibleName('Nicht neben Kevin');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-style', style);
    await expect(page.locator('.taken')).toHaveCount(1);
    const wide = () => document.documentElement.scrollWidth > innerWidth;
    expect(await page.evaluate(wide)).toBe(false);

    for (const who of staff.slice(1)) await seat(page, who);
    await page.locator('#check').click();
    await expect(page.locator('#confetti .lever')).toBeVisible();
    await expect(page.locator('#won')).toBeVisible();
    await page.locator('#won form button').last().click();

    await choose(page, 'pen');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-style', 'pen');
    expect(errors).toEqual([]);
  });

test('every style blinks, and moves do not restart the snow', async ({ page }) => {
  await start(page);
  await seat(page, staff[0]);
  for (const style of ['pen', 'classic', 'collage']) {
    await choose(page, style);
    const names = await page
      .locator('.taken')
      .evaluate((el) => el.getAnimations({ subtree: true }).map((a) => a.animationName));
    expect(names, style).toContain('blink');
    await page
      .locator('#windows .snow')
      .first()
      .evaluate((el) => (el.id = 'same'));
    await page.locator('#tray button').first().click();
    await page.locator('#tray button').first().click();
    await expect(page.locator('#same')).toHaveCount(1);
  }
});

test('an unknown style in the save becomes the default', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('not-next-to-kevin.style', '"comic"'));
  const errors = await start(page);
  await expect(page.locator('html')).toHaveAttribute('data-style', 'pen');
  await page.locator('#open-styles').click();
  await expect(page.locator('.samples svg')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('light and dark follow the device until one is chosen', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await start(page);
  const scheme = () =>
    page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement('i'));
      probe.style.color = 'light-dark(#fff, #000)';
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color === 'rgb(255, 255, 255)' ? 'light' : 'dark';
    });
  const colors = () =>
    page.locator('meta[name=theme-color]').evaluateAll((all) => all.map((meta) => meta.content));
  const switchTo = (name) => page.getByRole('radio', { name }).check({ force: true });
  expect(await scheme()).toBe('dark');

  await page.locator('#open-styles').click();
  await expect(page.getByRole('radio', { name: 'Automatisch' })).toBeChecked();
  await switchTo('Hell');
  expect(await scheme()).toBe('light');
  expect(new Set(await colors()).size).toBe(1);
  await page.locator('[data-style-id="pen"]').click();
  await page.reload();
  expect(await scheme()).toBe('light');

  await page.locator('#open-styles').click();
  await expect(page.getByRole('radio', { name: 'Hell' })).toBeChecked();
  await switchTo('Automatisch');
  expect(await scheme()).toBe('dark');
  expect(new Set(await colors()).size).toBe(2);
});
