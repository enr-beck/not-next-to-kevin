/* The introduction: offered once, explains its rules on the way, and leaves no trace. */
import { expect, test, type Page } from '@playwright/test';
import de from '../../src/lang/de.ts';
import en from '../../src/lang/en.ts';
import { freePuzzle } from '../../src/puzzle.ts';
import type { Person } from '../../src/rules.ts';
import { STYLES } from '../../src/styles.ts';

const { steps } = de.tutorial;
const plain = (text: string) => text.replace(/<[^>]*>/g, '');

const visit = async (
  page: Page,
  { address = '/', saved = {} }: { address?: string; saved?: Record<string, unknown> } = {},
) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: new Date('2026-12-28T10:00:00') });
  await page.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries))
      localStorage[`not-next-to-kevin.${key}`] ??= JSON.stringify(value);
  }, saved);
  await page.goto(address);
  return errors;
};
const seat = async (page: Page, who: Person, cell: number | undefined) => {
  await page.locator(`#tray [data-who="${who}"], .desk[data-drag="${who}"]`).click();
  await page.locator(`[data-cell="${cell}"]`).click();
};
const status = (page: Page) => page.locator('#status');
const progress = (page: Page) =>
  page.evaluate(() =>
    Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.includes('.v1.'))),
  );

test('a first visit leads through all steps to the puzzle of the day', async ({ page }) => {
  const errors = await visit(page);
  await page.locator('#play-tutorial').click();
  await expect(page.locator('#weekday')).toHaveText('Einführung');
  await expect(page.locator('#about')).toHaveText('Schritt 1 von 4');
  const before = await progress(page);

  /* A row is not a column, and diagonal is not next to. */
  await expect(status(page)).toHaveText(plain(steps.row.text));
  await expect(page.locator('#plan .row')).toHaveCount(1);
  await seat(page, 'kevin', 0);
  await expect(status(page)).toHaveText(plain(steps.row.wrong));
  await seat(page, 'kevin', 3);
  await expect(status(page)).toHaveText(plain(steps.next.text));
  await expect(page.locator('#plan .row')).toHaveCount(0);
  await seat(page, 'gisela', 1);
  await expect(status(page)).toHaveText(plain(steps.next.wrong));

  /* Checking too early says so and keeps the explanation. */
  await seat(page, 'yusuf', 0);
  await page.locator('#check').click();
  await expect(status(page)).toHaveText(`2 Wünsche sind nicht erfüllt. ${plain(steps.next.wrong)}`);
  await seat(page, 'gisela', 0);
  await expect(status(page)).toHaveText(plain(steps.check.text));
  await seat(page, 'yusuf', 1);
  await page.locator('#check').click();
  await expect(page.locator('#won')).toContainText(de.tutorial.wonTitle);
  await expect(page.locator('#won dl, #won textarea')).toHaveCount(0);
  expect(await progress(page)).toEqual(before);

  await page.locator('#play-on').click();
  await expect(page.locator('#weekday')).toHaveText('Montag, 28.12.2026');
  await expect(page.locator('.taken')).toHaveCount(0);
  await expect(status(page)).toHaveText(de.pick);
  await expect(status(page)).not.toHaveClass(/lesson/);
  await page.locator('#open-calendar').click();
  await expect(page.locator('#calendar dd')).toHaveText(['0', '–', '0']);
  await page.reload();
  await expect(page.locator('.desk').first()).toBeVisible();
  await expect(page.locator('#welcome')).toBeHidden();
  expect(errors).toEqual([]);
});

test('skipping leads to the puzzle of the link, before and during the introduction', async ({
  page,
}) => {
  await visit(page, { address: '/#2026-12-24' });
  await page.locator('#welcome button').last().click();
  await expect(page.locator('#weekday')).toHaveText('Donnerstag, 24.12.2026');
  await page.locator('#help').click();
  await page.locator('#to-tutorial').click();
  await expect(page.locator('#rules')).toBeHidden();
  await seat(page, 'kevin', 3);
  await page.getByRole('button', { name: 'Überspringen' }).click();
  await expect(page.locator('#weekday')).toHaveText('Donnerstag, 24.12.2026');
  await expect(page).toHaveURL('/#2026-12-24');
});

test('players are not asked, and a started puzzle is still there afterwards', async ({ page }) => {
  await visit(page, { address: '/#free3-easy-1', saved: { seenRules: true } });
  await expect(page.locator('.desk').first()).toBeVisible();
  await expect(page.locator('#welcome')).toBeHidden();
  const puzzle = freePuzzle('easy', 1);
  await seat(page, puzzle.staff[0]!, puzzle.seats[puzzle.staff[0]!]);
  await page.locator('#help').click();
  await page.locator('#to-tutorial').click();
  await expect(page.locator('.taken')).toHaveCount(0);
  /* A tick in the introduction is not one in the puzzle, and the row of the step stays. */
  await page.locator('#wish-2').click();
  await page.clock.runFor(5000);
  await expect(page.locator('#plan .row')).toHaveCount(1);
  await expect(status(page)).toHaveText(plain(steps.row.text));
  await page.locator('#more').click();
  await expect(page.locator('#weekday')).toHaveText('Leicht');
  await expect(page.locator('.taken')).toHaveCount(1);
  await expect(page.locator('#wishes input:checked')).toHaveCount(0);
});

test('a new day does not interrupt the introduction', async ({ page }) => {
  const errors = await visit(page);
  await page.locator('#play-tutorial').click();
  await page.clock.fastForward('24:00:00');
  await page.clock.runFor(2000);
  await expect(page.locator('#weekday')).toHaveText('Einführung');
  await page.locator('#more').click();
  await expect(page.locator('#weekday')).toHaveText('Dienstag, 29.12.2026');
  expect(errors).toEqual([]);
});

for (const colorScheme of ['light', 'dark'] as const)
  test(`it fits and is readable in every style and language, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const errors = await visit(page);
    await page.locator('#play-tutorial').click();
    for (const style of STYLES) {
      await page.locator('#open-styles').click();
      await page.locator(`[data-style-id="${style}"]`).click();
      await expect(page.locator('html')).toHaveAttribute('data-style', style);
      for (const t of [en, de]) {
        await page.locator('#language').click();
        await expect(status(page)).toHaveText(plain(t.tutorial.steps.row.text));
        const { contrasts, wide, bottom } = await page.evaluate(() => {
          const canvas = document.createElement('canvas').getContext('2d')!;
          const card = document.getElementById('status')!;
          const luminance = (color: string) => {
            canvas.fillStyle = color;
            canvas.fillRect(0, 0, 1, 1);
            const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data]
              .map((v) => v / 255)
              .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
          };
          const back = luminance(getComputedStyle(card).backgroundColor);
          const contrasts = [card, card.querySelector('b')!].map((el) => {
            const front = luminance(getComputedStyle(el).color);
            return (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05);
          });
          return {
            contrasts,
            wide: document.documentElement.scrollWidth > innerWidth,
            bottom: document.getElementById('check')!.getBoundingClientRect().bottom - innerHeight,
          };
        });
        for (const contrast of contrasts) expect(contrast, style).toBeGreaterThanOrEqual(4.5);
        expect(wide, style).toBe(false);
        expect(bottom, `${style}: plan, text and buttons fit on the screen`).toBeLessThanOrEqual(0);
      }
    }
    expect(errors).toEqual([]);
  });
