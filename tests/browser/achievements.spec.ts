/* The achievements: what a solved puzzle brings, and their overview. */
import { expect, test, type Page } from '@playwright/test';
import { addDays, freePuzzle, puzzleOf, type BasicPuzzle } from '../../src/puzzle.ts';

const DAY = '2026-12-28';
/* won: how many days before today are already solved, without a hint and with the first check */
const start = async (page: Page, won = 0) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const game = { won: true, onTime: true, seconds: 200, hints: 0, results: [[true]] };
  const days = Array.from({ length: won }, (_, i) => addDays(DAY, -i - 1));
  await page.addInitScript(
    ([days, game]) => {
      for (const day of days)
        localStorage.setItem(`not-next-to-kevin.v1.${day}`, JSON.stringify(game));
    },
    [days, game] as const,
  );
  await page.clock.install({ time: new Date(`${DAY}T10:00:00`) });
  await page.goto('/');
  await page.locator('#welcome button').last().click();
  return errors;
};
const solve = async (page: Page, puzzle: Pick<BasicPuzzle, 'staff' | 'seats'>) => {
  for (const who of puzzle.staff) {
    await page.locator(`#tray [data-who="${who}"]`).click();
    await page.locator(`[data-cell="${puzzle.seats[who]}"]`).click();
  }
  await page.locator('#check').click();
  await expect(page.locator('#won')).toBeVisible();
};
const award = (page: Page, id: string) => page.locator(`[data-achievement="${id}"]`);

test('a solved puzzle brings achievements, free play does not', async ({ page }) => {
  const errors = await start(page);
  await solve(page, puzzleOf(DAY));
  await expect(page.locator('#awarded')).toContainText('Erster Arbeitstag');
  await page.locator('#awarded').click();
  await expect(award(page, 'first')).toHaveClass('earned');
  await expect(award(page, 'first')).toContainText('Geschafft');
  await expect(award(page, 'regular')).toContainText('1 von 25');
  await expect(award(page, 'regular')).not.toHaveClass('earned');
  /* Closing leads back to the result. */
  await page.locator('#achievements .main').click();
  await expect(page.locator('#won')).toBeVisible();

  await page.locator('#play-on').click();
  await page.locator('[data-level="easy"]').click();
  await solve(page, freePuzzle('easy', 1));
  await expect(page.locator('#awarded')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('past days count, and only what is new is announced', async ({ page }) => {
  await start(page, 6);
  await page.locator('#open-calendar').click();
  await expect(page.locator('#open-achievements')).toContainText(/^Erfolge: [1-9]\d* von 12$/);
  await page.locator('#open-achievements').click();
  await expect(award(page, 'first')).toHaveClass('earned');
  await expect(award(page, 'noHints')).toContainText('6 von 7');
  await page.locator('#achievements .main').click();
  await page.locator('#calendar .main').click();
  await solve(page, puzzleOf(DAY));
  await expect(page.locator('#awarded')).toContainText('Eine Woche ohne Tipp');
  await expect(page.locator('#awarded')).not.toContainText('Erster Arbeitstag');
});

test('the overview fits on the screen in both languages', async ({ page }) => {
  await start(page, 6);
  for (const title of ['Erfolge', 'Achievements']) {
    await page.locator('#open-calendar').click();
    await page.locator('#open-achievements').click();
    await expect(page.locator('#achievements-title')).toHaveText(title);
    await expect(page.locator('#awards li')).toHaveCount(12);
    await expect(page.locator('#achievements .main')).toBeInViewport({ ratio: 1 });
    const wide = await page
      .locator('#achievements, #awards')
      .evaluateAll((all) => all.some((el) => el.scrollWidth > el.clientWidth));
    expect(wide).toBe(false);
    await page.locator('#achievements .main').click();
    await page.locator('#calendar .main').click();
    await page.locator('#language').click();
  }
});

test('the achievements come along to another device', async ({ page, browser }) => {
  await start(page, 6);
  await solve(page, puzzleOf(DAY));
  await page.locator('#won form button').last().click();
  const overview = async (on: Page) => {
    await on.locator('#open-calendar').click();
    await on.locator('#open-achievements').click();
    const text = await on.locator('#awards').innerText();
    await on.locator('#achievements .main').click();
    return text;
  };
  const here = await overview(page);
  expect(here).toContain('Eine Woche ohne Tipp');
  await page.locator('#to-transfer').click();
  const code = await page.locator('#code').inputValue();

  const context = await browser.newContext({ locale: 'de-DE' });
  const other = await context.newPage();
  await start(other);
  expect(await overview(other)).not.toBe(here);
  await other.locator('#to-transfer').click();
  await other.locator('#pasted').fill(code);
  await other.locator('#take-code').click();
  await expect(other.locator('#transfer-status')).not.toBeEmpty();
  await other.locator('#transfer form button').click();
  expect(await overview(other)).toBe(here);
  await context.close();
});
