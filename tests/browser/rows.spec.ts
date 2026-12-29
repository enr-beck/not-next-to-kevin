/* Ticking off a wish about a row shows the row in the plan. */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { freePuzzle, type FreePuzzle } from '../../src/puzzle.ts';
import type { Person, Wish } from '../../src/rules.ts';

/* The first free puzzle that fits, so that it does not matter what the days bring. */
const find = (fits: (w: Wish, puzzle: FreePuzzle) => boolean) => {
  for (const level of ['easy', 'medium', 'hard'] as const)
    for (let number = 1; number <= 40; number++) {
      const puzzle = freePuzzle(level, number);
      const wish = puzzle.wishes.findIndex((w) => fits(w, puzzle));
      if (wish >= 0) return { puzzle, wish };
    }
  throw new Error('no such puzzle');
};
const start = async (page: Page, id: string) => {
  await page.clock.install({ time: new Date('2026-12-28T12:00:00') });
  await page.goto(`/#${id}`);
  await page.locator('#welcome button').last().click();
};
const seat = async (page: Page, who: Person, cell: number | undefined) => {
  await page.locator(`#tray [data-who="${who}"]`).click();
  await page.locator(`[data-cell="${cell}"]`).click();
};
const rows = (page: Page) => page.locator('#plan .row');
/* The highlight covers exactly the row of this desk. */
const covers = async (page: Page, highlight: Locator, cell: number) => {
  const a = (await highlight.boundingBox())!;
  const b = (await page.locator(`[data-cell="${cell}"]`).boundingBox())!;
  const plan = (await page.locator('#plan').boundingBox())!;
  expect(Math.abs(a.y + a.height / 2 - (b.y + b.height / 2))).toBeLessThan(5);
  expect(a.height).toBeLessThanOrEqual(b.height);
  expect(a.width).toBeGreaterThan(plan.width - 20);
};

for (const type of ['row', 'notRow'])
  test(`${type}: shows where someone sits, not where they belong`, async ({ page }) => {
    const { puzzle, wish } = find((w) => w.type === type);
    const { who, other } = puzzle.wishes[wish]!;
    const { cols, cells } = puzzle.room;
    await start(page, puzzle.id);
    const box = page.locator(`#wish-${wish}`);

    /* Nobody sits yet: all rows, and the tick works as before. */
    await box.click();
    await expect(box).toBeChecked();
    await expect(rows(page)).toHaveCount(cells.length / cols);
    await expect(page.locator('#status')).toHaveText('Reihen gehen von links nach rechts.');
    await page.clock.runFor(5000);
    await expect(rows(page)).toHaveCount(0);

    /* Both sit, the other one in a wrong row: that is the row to show. */
    const row = (cell: number) => Math.floor(cell / cols);
    const wrong = cells.findIndex((c, i) => c === 'desk' && row(i) !== row(puzzle.seats[other!]!));
    const free = cells.findIndex((c, i) => c === 'desk' && row(i) !== row(wrong));
    await seat(page, who, free);
    await box.click();
    await covers(page, rows(page), free);
    await seat(page, other!, wrong);
    await expect(rows(page)).toHaveCount(0);
    await box.click();
    await expect(rows(page)).toHaveCount(1);
    await covers(page, rows(page), wrong);
    await expect(page.locator('#status')).toContainText(`Das ist Reihe ${row(wrong) + 1}`);
    await page.reload();
    await expect(box).toBeChecked();
  });

test('the back row is the last one', async ({ page }) => {
  const { puzzle, wish } = find((w) => w.type === 'back');
  await start(page, puzzle.id);
  await page.locator(`#wish-${wish}`).click();
  await expect(rows(page)).toHaveCount(1);
  await covers(page, rows(page), puzzle.room.cells.lastIndexOf('desk'));
});

test('other wishes show no row, and a hint keeps its text', async ({ page }) => {
  const { puzzle, wish } = find(
    (w, p) => w.type === 'row' && p.wishes.some((x) => x.type === 'next'),
  );
  await start(page, puzzle.id);
  await page.locator('#hint').click();
  const text = (await page.locator('#status').textContent())!;
  const top = () => page.locator('#requests').evaluate((el: HTMLElement) => el.offsetTop);
  const before = await top();
  await page.locator(`#wish-${wish}`).click();
  await expect(page.locator('#status')).not.toHaveText(text);
  expect(await top()).toBe(before);
  await page.locator(`#wish-${puzzle.wishes.findIndex((w) => w.type === 'next')}`).click();
  await expect(rows(page)).toHaveCount(0);
  await expect(page.locator('#status')).toHaveText(text);
  await page.locator(`#wish-${wish}`).click();
  await page.clock.runFor(5000);
  await expect(page.locator('#status')).toHaveText(text);
});
