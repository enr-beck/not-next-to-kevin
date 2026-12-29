/* Installed app: starting without a network, new versions and a new day. */
import { cp, readFile, writeFile } from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { expect, test as base, type Page } from '@playwright/test';
import { puzzleOf } from '../../src/puzzle.ts';

const DIST = path.join(import.meta.dirname, '../../dist');
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

/* A server that can go offline and switch to another build */
interface Server {
  root: string;
  online: boolean;
  url: string;
}
const test = base.extend<{ server: Server }>({
  server: async ({}, use) => {
    const state: Server = { root: DIST, online: true, url: '' };
    const server = http.createServer(async (request, response) => {
      if (!state.online) return request.socket.destroy();
      const name = new URL(request.url!, 'http://localhost').pathname.replace(/\/$/, '/index.html');
      try {
        const body = await readFile(path.join(state.root, name));
        response.writeHead(200, { 'content-type': TYPES[path.extname(name)] ?? 'text/plain' });
        response.end(body);
      } catch {
        response.writeHead(404).end();
      }
    });
    await new Promise<void>((done) => server.listen(0, 'localhost', done));
    state.url = `http://localhost:${(server.address() as AddressInfo).port}/`;
    await use(state);
    server.closeAllConnections();
    server.close();
  },
});

const waitForWorker = (page: Page) =>
  page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
/* This is how the browser reports that the app comes back from the background */
const comeBack = (page: Page) =>
  page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

async function buildNewVersion(folder: string) {
  await cp(DIST, folder, { recursive: true });
  const replace = async (name: string, search: RegExp, replacement: string) => {
    const file = path.join(folder, name);
    const source = await readFile(file, 'utf8');
    expect(source).toMatch(search);
    await writeFile(file, source.replace(search, replacement));
  };
  await replace('index.html', /name="version" content="\w+"/, 'name="version" content="new"');
  await replace('service-worker.js', /^const VERSION = .*;/, 'const VERSION = "new";');
}
const version = (page: Page) => page.locator('meta[name=version]').getAttribute('content');

test('starts without a network and offers a new version', async ({ page, server }, testInfo) => {
  await page.goto(server.url);
  await page.locator('#welcome button').last().click();
  await waitForWorker(page);
  await expect(page.locator('#update')).toBeHidden();

  server.online = false;
  await page.reload();
  /* The intro is part of the offline copy. */
  expect(await page.evaluate(() => typeof softCapSplash)).toBe('object');
  await page.locator('#tray button').first().click();
  await page.locator('.desk:not(.taken)').first().click();
  await expect(page.locator('.taken')).toHaveCount(1);
  expect(await page.evaluate(() => document.fonts.ready.then((f) => f.size))).toBeGreaterThan(0);

  server.root = testInfo.outputPath('new-version');
  await buildNewVersion(server.root);
  server.online = true;
  await comeBack(page);
  await expect(page.locator('#update')).toBeVisible();
  expect(await version(page)).not.toBe('new');
  await page.locator('#reload').click();
  await expect.poll(() => version(page).catch(() => '')).toBe('new');
  await expect(page.locator('#update')).toBeHidden();
  await expect(page.locator('.taken')).toHaveCount(1);

  server.online = false;
  await page.reload();
  expect(await version(page)).toBe('new');
  await expect(page.locator('.taken')).toHaveCount(1);

  /* A shared link also works without a network. */
  await page.goto('about:blank');
  await page.goto(`${server.url}#2026-12-01`);
  await expect(page.locator('#weekday')).toContainText('1.12.2026');
});

test('an art style can be chosen without a network', async ({ page, server }) => {
  await page.goto(server.url);
  await page.locator('#welcome button').last().click();
  await waitForWorker(page);
  server.online = false;
  await page.locator('#open-styles').click();
  await page.locator('[data-style-id="collage"]').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-style', 'collage');
  expect(await page.evaluate(() => document.fonts.check('16px "Londrina Solid"'))).toBe(true);
});

test('the manifest is complete and follows the language', async ({ page, server }) => {
  await page.goto(server.url);
  await page.locator('#welcome button').last().click();
  const manifest = async () => {
    const href = await page.locator('#manifest').evaluate((link: HTMLLinkElement) => link.href);
    return { href, ...(await (await page.request.get(href)).json()) };
  };
  const german = await manifest();
  expect(german.name).toBe('Nicht neben Kevin');
  for (const icon of german.icons) {
    const file = await page.request.get(new URL(icon.src, german.href).href);
    expect(file.status(), icon.src).toBe(200);
  }
  await page.locator('#language').click();
  expect((await manifest()).name).toBe('Not Next to Kevin');
});

/* Browsers resolve an "id" in the manifest against the domain, not the folder. With "./" all games on
   enr-beck.github.io would be the same app. Without it, the start address is the identity. */
test('the app has an identity of its own next to other games on the domain', async ({
  page,
  server,
}, testInfo) => {
  server.root = testInfo.outputPath('domain');
  await cp(DIST, path.join(server.root, 'not-next-to-kevin'), { recursive: true });
  const folder = `${server.url}not-next-to-kevin/`;
  for (const language of ['de', 'en']) {
    const address = `${folder}manifest.${language}.webmanifest`;
    const { id, start_url } = await (await page.request.get(address)).json();
    const start = new URL(start_url, address);
    expect(id ? new URL(id, start.origin).href : start.href).toBe(folder);
  }
});

test('the new day arrives by itself, but not in the middle of a puzzle', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-28T23:59:30') });
  await page.goto('/');
  await page.locator('#welcome button').last().click();
  await expect(page.locator('#weekday')).toContainText('Montag');
  await page.clock.runFor(60_000);
  await expect(page.locator('#weekday')).toContainText('Dienstag');

  const { staff, seats } = puzzleOf('2026-12-29');
  await page.locator(`#tray [data-who="${staff[0]}"]`).click();
  await page.locator(`[data-cell="${seats[staff[0]!]}"]`).click();
  await page.clock.fastForward('24:00:00');
  await comeBack(page);
  await expect(page.locator('#weekday')).toContainText('Dienstag');
  await expect(page.locator('.taken')).toHaveCount(1);
  await page.locator('#following').click();
  await expect(page.locator('#weekday')).toContainText('Mittwoch');
});
