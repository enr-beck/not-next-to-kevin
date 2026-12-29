/* "What's new?": opening, turning pages and unfolding, made from the same files as the game. */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { parseChangelog } from '../../src/changelog.ts';
import de from '../../src/lang/de.ts';
import { STYLES } from '../../src/styles.ts';

const read = (file: string) =>
  parseChangelog(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const german = read('CHANGELOG.de.md');
const english = read('CHANGELOG.md');
const pages = Math.ceil(german.length / 10);
const HOUR = 60 * 60_000;

test.use({ timezoneId: 'Pacific/Auckland' });

/* after: how long after the newest version, saved: what the browser remembers */
const start = async (
  page: Page,
  {
    after = 60_000,
    saved = { seenRules: true },
  }: { after?: number; saved?: Record<string, unknown> } = {},
) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: Date.parse(german[0]!.time) + after });
  await page.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries))
      localStorage[`not-next-to-kevin.${key}`] ??= JSON.stringify(value);
  }, saved);
  await page.goto('/');
  return errors;
};
const button = (page: Page) => page.locator('#open-changelog');
const badge = (page: Page) => page.locator('#open-changelog b');
const items = (page: Page) => page.locator('#versions details');

test('on the very first visit everything counts as read', async ({ page }) => {
  await start(page, { saved: {} });
  await page.locator('#welcome button').last().click();
  await expect(badge(page)).toBeHidden();
  await expect(button(page)).toHaveAccessibleName(de.changelog.title);
  await page.reload();
  await expect(button(page)).toBeVisible();
  await expect(badge(page)).toBeHidden();
  await button(page).click();
  await expect(page.locator('.facts b')).toHaveCount(0);
});

test('unread versions are counted and marked until they have been seen', async ({ page }) => {
  await start(page, { saved: { seenRules: true, seenVersion: german[2]!.version } });
  await expect(badge(page)).toHaveText('2');
  await expect(button(page)).toHaveAccessibleName(`${de.changelog.title}, 2 ungelesen`);
  await button(page).click();
  await expect(page.locator('.facts b')).toHaveText(['Ungelesen', 'Ungelesen']);
  await page.locator('#changelog form button').click();
  await expect(page.locator('#changelog')).toBeHidden();
  await expect(badge(page)).toBeHidden();
  await page.reload();
  await expect(button(page)).toBeVisible();
  await expect(badge(page)).toBeHidden();
});

test('someone who played before there was a changelog has read nothing', async ({ page }) => {
  await start(page);
  await expect(badge(page)).toHaveText(String(german.length));
});

test('only the newest version is open, the others unfold by tap and by keyboard', async ({
  page,
}) => {
  const errors = await start(page);
  await button(page).click();
  await expect(items(page)).toHaveCount(Math.min(10, german.length));
  await expect(page.locator('#versions details[open]')).toHaveCount(1);
  await expect(items(page).first()).toHaveAttribute('open');
  await expect(items(page).first().locator('li').first()).toBeVisible();

  const second = items(page).nth(1);
  const kinds = german[1]!.groups.map(({ kind }) => de.changelog.kinds[kind]);
  await expect(second.locator('h4')).toHaveText(german[1]!.title);
  await expect(second.locator('summary')).toContainText(german[1]!.version);
  await expect(second.locator('.kinds i')).toHaveCount(kinds.length);
  for (const kind of kinds)
    await expect(second.locator('summary').getByRole('img', { name: kind })).toBeVisible();
  await expect(second.locator('li').first()).toBeHidden();
  await second.locator('summary').click();
  await expect(second.locator('h5')).toHaveText(kinds);
  await expect(second.locator('li').first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(second.locator('li').first()).toBeHidden();
  await page.keyboard.press('Space');
  await expect(second.locator('li').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#changelog')).toBeHidden();
  expect(errors).toEqual([]);
});

test('ten versions per page, in the order of the file', async ({ page }) => {
  await start(page);
  await button(page).click();
  const position = page.locator('#versions-page');
  const seen = [];
  for (let n = 1; n <= pages; n++) {
    await expect(position).toHaveText(`Seite ${n} von ${pages}`);
    seen.push(...(await page.locator('#versions h4').allTextContents()));
    await expect(page.locator('#versions details[open]')).toHaveCount(n === 1 ? 1 : 0);
    expect(await page.locator('#versions').evaluate((el) => el.scrollTop)).toBe(0);
    if (n < pages) await page.getByRole('button', { name: 'Ältere Versionen' }).click();
  }
  expect(seen).toEqual(german.map(({ title }) => title));
  await expect(page.locator('#versions-older')).toBeDisabled();
  /* The keyboard focus moves on to the button that still works. */
  await expect(page.locator('#versions-newer')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(position).toHaveText(`Seite ${pages - 1} von ${pages}`);
});

test('days and times are those of the player', async ({ page }) => {
  const here = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('de', { timeZone: 'Pacific/Auckland', ...options }).format(
      new Date(german[0]!.time),
    );
  const day = page.locator('#versions h3').first();
  await start(page, { after: 0 });
  await button(page).click();
  await expect(day).toHaveText('Heute');
  await expect(page.locator('#versions time').first()).toHaveText(here({ timeStyle: 'short' }));
  await page.clock.setSystemTime(Date.parse(german[0]!.time) + 24 * HOUR);
  await page.reload();
  await button(page).click();
  await expect(day).toHaveText('Gestern');
  await page.clock.setSystemTime(Date.parse(german[0]!.time) + 72 * HOUR);
  await page.reload();
  await button(page).click();
  await expect(day).toHaveText(here({ dateStyle: 'medium' }).replace(/\b0/g, ''));
});

test('the English game shows the English changelog', async ({ page }) => {
  await start(page);
  await page.locator('#language').click();
  await button(page).click();
  await expect(page.locator('#versions h4').first()).toHaveText(english[0]!.title);
  await expect(page.locator('#versions h4').first()).toHaveAttribute('lang', 'en');
  await expect(page.locator('#versions')).not.toContainText('#');
});

for (const colorScheme of ['light', 'dark'] as const)
  test(`it fits and is readable in every style, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await start(page);
    for (const style of STYLES) {
      await page.locator('#open-styles').click();
      await page.locator(`[data-style-id="${style}"]`).click();
      await button(page).click();
      const { contrasts, wide } = await page.evaluate(() => {
        const canvas = document.createElement('canvas').getContext('2d')!;
        const list = document.getElementById('versions')!;
        const luminance = (color: string) => {
          const probe = list.appendChild(document.createElement('span'));
          probe.style.color = color;
          canvas.fillStyle = getComputedStyle(probe).color;
          probe.remove();
          canvas.fillRect(0, 0, 1, 1);
          const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data]
            .map((v) => v / 255)
            .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
        };
        /* Icons have the colour of the card on that of their kind, so the contrast is the same. */
        const card = luminance('var(--card)');
        const contrasts = ['--ink', '--added', '--changed', '--fixed'].map((name) => {
          const color = luminance(`var(${name})`);
          return [name, (Math.max(card, color) + 0.05) / (Math.min(card, color) + 0.05)];
        });
        return { contrasts, wide: list.scrollWidth > list.clientWidth };
      });
      for (const [name, contrast] of contrasts)
        expect(contrast, `${name} in ${style}`).toBeGreaterThanOrEqual(4.5);
      expect(wide, style).toBe(false);
      await page.locator('#changelog form button').click();
    }
  });
