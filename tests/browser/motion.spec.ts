/* Movement in the office, and that it does not give away anything before a check */
import { expect, test, type Page } from '@playwright/test';
import { puzzleOf } from '../../src/puzzle.ts';
import { adjacent, fulfilled, type Person, type Seats } from '../../src/rules.ts';
import { MOVING } from './moving.ts';

test.use(MOVING);

const DAY = '2026-12-28';
const puzzle = puzzleOf(DAY);
const { staff, seats, wishes, room } = puzzle;

const start = async (page: Page) => {
  await page.clock.install({ time: new Date(`${DAY}T10:00:00`) });
  await page.goto('/');
  await page.locator('#welcome button').last().click();
};
const cell = (page: Page, n: number | undefined) => page.locator(`[data-cell="${n}"]`);
const fill = async (page: Page, plan: Seats) => {
  for (const who of staff) {
    await page.locator(`#tray [data-who="${who}"]`).click();
    await cell(page, plan[who]).click();
  }
};
const cellsOf = (page: Page, name: string) =>
  page
    .locator(`.desk.${name}`)
    .evaluateAll((all) => all.map((desk) => +desk.dataset.cell!).sort((a, b) => a - b));

test('people drop onto their chair, but only a check shows who is unhappy', async ({ page }) => {
  await start(page);
  const [a, b] = staff as [Person, Person];
  const wrong = { ...seats, [a]: seats[b], [b]: seats[a] };
  const right = staff.find((p) => wrong[p] === seats[p])!;
  for (const who of [a, right]) {
    await page.locator(`#tray [data-who="${who}"]`).click();
    await cell(page, wrong[who]).click();
    await expect(cell(page, wrong[who])).toHaveClass('desk taken landing');
  }
  await page.locator('#reset').click();
  await fill(page, wrong);
  await expect(page.locator('.upset, .away')).toHaveCount(0);

  await page.locator('#check').click();
  const unhappy = wishes.filter((w) => !fulfilled(w, wrong, room)).map((w) => wrong[w.who]!);
  expect(await cellsOf(page, 'upset')).toEqual([...new Set(unhappy)].sort((x, y) => x - y));
  await expect(page.locator('.away, #confetti')).toHaveCount(0);
});

test('the office celebrates and moves away from Kevin before the result appears', async ({
  page,
}) => {
  await start(page);
  await fill(page, seats);
  await page.locator('#check').click();
  await expect(page.locator('#confetti')).toBeVisible();
  await expect(page.locator('#won')).toBeHidden();
  await expect(page.locator('#won')).toBeVisible();
  await expect(page.locator('#confetti')).toHaveCount(0);

  const likesKevin = (p: Person) =>
    wishes.some((w) => w.who === p && ['next', 'between'].includes(w.type) && w.other === 'kevin');
  const away = staff.filter((p) => adjacent(seats[p]!, seats.kevin!, room.cols) && !likesKevin(p));
  const cells = away.map((p) => seats[p]!).sort((x, y) => x - y);
  expect(cells.length).toBeGreaterThan(0);
  expect(await cellsOf(page, 'away')).toEqual(cells);
  await page.reload();
  await expect(page.locator('.away')).toHaveCount(cells.length);
});

test('opening another day ends the party', async ({ page }) => {
  await start(page);
  await fill(page, seats);
  await page.locator('#check').click();
  await expect(page.locator('#confetti')).toBeVisible();
  await page.locator('#previous').click();
  await expect(page.locator('#confetti')).toHaveCount(0);
  await page.clock.runFor(5000);
  await expect(page.locator('#won')).toBeHidden();
});

test('without movement the result appears at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  await fill(page, seats);
  await page.locator('#check').click();
  await expect(page.locator('#won')).toBeVisible({ timeout: 500 });
  await expect(page.locator('#confetti')).toHaveCount(0);
  const running = await page.evaluate(() => document.getAnimations().length);
  expect(running).toBe(0);
});
