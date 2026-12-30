/* The player's own notes: which desks are possible for whom */
import { expect, test, type Page } from '@playwright/test';
import de from '../../src/lang/de.ts';
import { puzzleOf } from '../../src/puzzle.ts';
import type { Person } from '../../src/rules.ts';
import { STYLES } from '../../src/styles.ts';

/* A Saturday with nine people */
const DAY = '2027-01-16';
const puzzle = puzzleOf(DAY);
const [a, b] = puzzle.staff as [Person, Person];
const desks = puzzle.room.cells.flatMap((kind, i) => (kind === 'desk' ? [i] : [])) as [
  number,
  number,
  number,
];

async function start(page: Page, saved: Record<string, unknown> = {}) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: new Date(`${DAY}T10:00:00`) });
  await page.addInitScript(
    (entries) => {
      for (const [key, value] of Object.entries(entries))
        localStorage[`not-next-to-kevin.${key}`] ??= JSON.stringify(value);
    },
    { seenRules: true, ...saved },
  );
  await page.goto('/');
  return errors;
}
const tray = (page: Page, who: Person) => page.locator(`#tray [data-who="${who}"]`);
const cell = (page: Page, n: number) => page.locator(`[data-cell="${n}"]`);
const notes = (page: Page, n: number) => cell(page, n).locator('small i');
const short = (who: Person) => de.names[who].slice(0, 2);

test('note desks, undo, clear and keep them after a reload', async ({ page }) => {
  const errors = await start(page);
  await page.locator('#note').click();
  await expect(page.locator('#note')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#status')).toHaveText(de.pickToNote);
  await tray(page, a).click();
  await expect(page.locator('#status')).toHaveText(de.noteFor(de.names[a]));
  await cell(page, desks[0]).click();
  await cell(page, desks[1]).click();
  await tray(page, b).click();
  await cell(page, desks[1]).click();
  await expect(notes(page, desks[0])).toHaveText([short(a)]);
  await expect(notes(page, desks[1])).toHaveText([short(a), short(b)]);
  await expect(cell(page, desks[0])).toHaveAccessibleName(new RegExp(`Notiz: ${de.names[a]}$`));
  await expect(page.locator('.taken')).toHaveCount(0);

  /* A second tap deletes the note, and undo brings it back. */
  await cell(page, desks[1]).click();
  await expect(notes(page, desks[1])).toHaveText([short(a)]);
  await page.locator('#undo').click();
  await expect(notes(page, desks[1])).toHaveText([short(a), short(b)]);

  await page.reload();
  await expect(page.locator('#note')).toHaveAttribute('aria-pressed', 'false');
  await expect(notes(page, desks[1])).toHaveText([short(a), short(b)]);

  /* Clearing only concerns the notes while they are switched on. */
  await expect(page.locator('#reset')).toBeDisabled();
  await page.locator('#note').click();
  await page.locator('#reset').click();
  await expect(page.locator('.desk small')).toHaveCount(0);
  await page.locator('#undo').click();
  await expect(notes(page, desks[0])).toHaveText([short(a)]);
  expect(errors).toEqual([]);
});

test('notes of people with a desk are hidden until these are selected', async ({ page }) => {
  await start(page, { [`v1.${DAY}`]: { seats: {}, marks: { [a]: desks.slice(0, 2) } } });
  await tray(page, a).click();
  await cell(page, desks[2]).click();
  await expect(page.locator('.desk small')).toHaveCount(0);
  await cell(page, desks[2]).click();
  await expect(page.locator('.desk small .own')).toHaveCount(2);
  await cell(page, desks[2]).click();
  await page.locator('#undo').click();
  await expect(tray(page, a)).toHaveCount(1);
  await expect(page.locator('.desk small')).toHaveCount(2);
});

test('hints ignore the notes, even wrong ones', async ({ browser }) => {
  const wrong = Object.fromEntries(
    puzzle.staff.map((p) => [p, [desks.find((d) => d !== puzzle.seats[p])]]),
  );
  const hintWith = async (marks: object) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await start(page, { [`v1.${DAY}`]: { seats: {}, marks } });
    await expect(page.locator('.desk small').first()).toHaveCount(Object.keys(marks).length && 1);
    await page.locator('#hint').click();
    const text = await page.locator('#status').textContent();
    await context.close();
    return text;
  };
  expect(await hintWith(wrong)).toBe(await hintWith({}));
});

test('the code for another device contains the notes', async ({ page, browser }) => {
  await start(page, { [`v1.${DAY}`]: { seats: {}, marks: { [a]: [desks[0]] } } });
  await page.locator('#open-calendar').click();
  await page.locator('#to-transfer').click();
  const code = await page.locator('#code').inputValue();
  const context = await browser.newContext();
  const other = await context.newPage();
  await start(other);
  await other.locator('#open-calendar').click();
  await other.locator('#to-transfer').click();
  await other.locator('#pasted').fill(code);
  await other.locator('#take-code').click();
  await other.locator('#transfer form button').click();
  await expect(notes(other, desks[0])).toHaveText([short(a)]);
  await context.close();
});

for (const style of STYLES)
  test(`${style}: everyone's notes fit at a desk, and all buttons have room, even with a wide font`, async ({
    page,
  }) => {
    const marks = Object.fromEntries(puzzle.staff.map((p) => [p, [desks[0]]]));
    await start(page, { style, [`v1.${DAY}`]: { seats: {}, marks } });
    await expect(page.locator('html')).toHaveAttribute('data-style', style);
    await page.evaluate(() => document.fonts.ready);
    const desk = (await cell(page, desks[0]).boundingBox())!;
    await expect(notes(page, desks[0])).toHaveCount(puzzle.staff.length);
    for (const el of await notes(page, desks[0]).all()) {
      const box = (await el.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(desk.x);
      expect(box.x + box.width).toBeLessThanOrEqual(desk.x + desk.width);
      expect(box.y + box.height).toBeLessThanOrEqual(desk.y + desk.height);
    }
    /* With the longest text on the hint button */
    await page.locator('#hint').click();
    for (const spacing of ['normal', '2px']) {
      await page.locator('#tools button').evaluateAll((all, value) => {
        for (const el of all) (el as HTMLElement).style.letterSpacing = value;
      }, spacing);
      const cramped = await page
        .locator('#tools button:visible')
        .evaluateAll((all) =>
          all
            .filter(
              (el) =>
                el.scrollWidth > el.clientWidth ||
                el.getBoundingClientRect().right > document.documentElement.clientWidth,
            )
            .map((el) => el.id),
        );
      expect(cramped, `letter spacing ${spacing}`).toEqual([]);
    }
  });
