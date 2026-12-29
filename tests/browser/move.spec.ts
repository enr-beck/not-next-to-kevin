/* The way from the old address to the new one, with the progress. */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import { ADDRESS } from '../../src/address.ts';
import { DIST, TYPES, test } from './server.ts';

const MOVE = `${DIST}-move`;
const won = { won: true, onTime: true, seats: {}, results: [[true]], seconds: 61 };

const put = (page: Page, saved: Record<string, unknown>) =>
  page.evaluate((entries) => {
    for (const [key, value] of Object.entries(entries))
      localStorage[`not-next-to-kevin.${key}`] = JSON.stringify(value);
  }, saved);
const get = (page: Page, key: string) =>
  page.evaluate((key) => JSON.parse(localStorage[`not-next-to-kevin.${key}`] ?? 'null'), key);

/* The new address answers with the game that was just built. */
test.beforeEach(async ({ page, server }) => {
  server.root = MOVE;
  await page.route(`${ADDRESS}**`, async (route) => {
    const name = new URL(route.request().url()).pathname.replace(/\/$/, '/index.html');
    /* A service worker would get past this and ask the real address. */
    const body =
      name === '/service-worker.js'
        ? null
        : await readFile(path.join(DIST, name)).catch(() => null);
    if (!body) return route.fulfill({ status: 404 });
    await route.fulfill({ body, contentType: TYPES[path.extname(name)] ?? 'text/plain' });
  });
});

test('the progress comes along, and what is better at the new address stays', async ({
  page,
  server,
}) => {
  await page.goto(ADDRESS);
  await put(page, { 'v1.2026-12-02': { ...won, seconds: 30 }, theme: 'light' });

  await page.goto(`${server.url}licenses.txt`);
  await put(page, {
    'v1.2026-12-01': won,
    'v1.2026-12-02': won,
    language: 'en',
    theme: 'dark',
    seenRules: true,
  });
  await page.goto(`${server.url}#2026-12-01`);
  await expect(page.locator('h1')).toHaveText('Kevin has moved');
  await page.locator('#go').click();

  await expect(page).toHaveURL(`${ADDRESS}#2026-12-01`);
  await expect(page.locator('#weekday')).toContainText('1 Dec 2026');
  await expect(page.locator('#status')).toContainText('1 puzzle');
  await expect(page.locator('#welcome')).toBeHidden();
  expect(await get(page, 'v1.2026-12-01')).toMatchObject({ won: true, seconds: 61 });
  expect(await get(page, 'v1.2026-12-02')).toMatchObject({ seconds: 30 });
  expect(await get(page, 'theme')).toBe('light');

  /* From now on, old links lead straight to the game. */
  await page.goto(`${server.url}#2026-12-02`);
  await expect(page).toHaveURL(`${ADDRESS}#2026-12-02`);
});

test('without any progress, an old link leads straight to its puzzle', async ({ page, server }) => {
  await page.goto(`${server.url}#2026-12-03`);
  await expect(page).toHaveURL(`${ADDRESS}#2026-12-03`);
  await expect(page.locator('#weekday')).toContainText('3.12.2026');
});

test('a link with a broken code says so and changes nothing', async ({ page }) => {
  await page.goto(`${ADDRESS}#progress=KEVIN1-abc&2026-12-03`);
  await expect(page).toHaveURL(`${ADDRESS}#2026-12-03`);
  await expect(page.locator('#status')).toContainText('Dieser Code ist falsch');
  expect((await get(page, 'v1.2026-12-03'))?.won ?? false).toBe(false);
});

test('an installed game with an offline copy finds the way', async ({ page, server }) => {
  server.root = DIST;
  await page.goto(server.url);
  await page.locator('#welcome button').last().click();
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  await put(page, { 'v1.2026-12-01': won });

  server.root = MOVE;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.locator('#update')).toBeVisible();
  await page.locator('#reload').click();
  await expect(page.locator('h1')).toHaveText('Kevin ist umgezogen');
  expect(await page.evaluate(() => caches.keys())).toEqual([]);
});

test('the page fits the screen and offers the code for the app', async ({ page, server }) => {
  await page.goto(`${server.url}licenses.txt`);
  await put(page, { 'v1.2026-12-01': won });
  await page.goto(server.url);
  await expect(page.locator('textarea')).toHaveValue(/^KEVIN1-/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('imprint and privacy notice open outside, and the game stays', async ({ page, server }) => {
  await page
    .context()
    .route('https://www.softcapgames.com/**', (route) => route.fulfill({ body: 'Soft Cap Games' }));
  const follow = async () => {
    const address = page.url();
    for (const [name, path] of [
      ['Impressum', 'imprint'],
      ['Datenschutz', 'privacy'],
    ] as const) {
      const opened = page.waitForEvent('popup');
      await page.getByRole('link', { name }).click();
      const website = await opened;
      await expect(website).toHaveURL(`https://www.softcapgames.com/de/${path}/`);
      await website.close();
      await expect(page).toHaveURL(address);
    }
  };

  await page.goto(`${server.url}licenses.txt`);
  await put(page, { 'v1.2026-12-01': won });
  await page.goto(server.url);
  await follow();

  await page.goto(ADDRESS);
  await page.locator('#welcome button').last().click();
  await page.locator('#help').click();
  await follow();
  await expect(page.locator('#rules')).toBeVisible();
});
