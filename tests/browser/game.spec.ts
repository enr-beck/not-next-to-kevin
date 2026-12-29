import { expect, test, type Locator, type Page } from '@playwright/test';
import { nextStep } from '../../src/hints.ts';
import { freePuzzle, puzzleOf, type BasicPuzzle } from '../../src/puzzle.ts';
import type { Person } from '../../src/rules.ts';

const start = async (page: Page, day: string) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: new Date(`${day}T10:00:00`) });
  await page.goto('/');
  await page.locator('#welcome button').last().click();
  return errors;
};
const tray = (page: Page, who: Person) => page.locator(`#tray [data-who="${who}"]`);
const cell = (page: Page, n: number | undefined) => page.locator(`[data-cell="${n}"]`);
const solve = async (page: Page, puzzle: Pick<BasicPuzzle, 'staff' | 'seats'>) => {
  for (const who of puzzle.staff) {
    await tray(page, who).click();
    await cell(page, puzzle.seats[who]).click();
  }
};

for (const day of ['2026-12-28', '2027-01-02', '2027-01-03'])
  test(`solve ${day}, reload and keep the result`, async ({ page }) => {
    const errors = await start(page, day);
    const puzzle = puzzleOf(day);
    await expect(page.locator('#check')).toBeDisabled();
    await solve(page, puzzle);
    await page.locator('#check').click();
    await expect(page.locator('#won')).toBeVisible();
    await expect(page.locator('#result')).toHaveValue(/1 Versuch, ohne Tipp/);
    await page.reload();
    await expect(page.locator('#won')).toBeHidden();
    await expect(page.locator('#tray')).toBeHidden();
    await expect(page.locator('#check')).toHaveText('Ergebnis kopieren');
    expect(errors).toEqual([]);
  });

/* 1 January has a meeting room, 2 January also four rows. */
for (const [day, rows] of [
  ['2027-01-01', 3],
  ['2027-01-02', 4],
] as const)
  test(`the room of ${day} fits on the screen`, async ({ page }) => {
    const errors = await start(page, day);
    const puzzle = puzzleOf(day);
    const { cols, cells } = puzzle.room;
    expect(cells.length / cols).toBe(rows);
    const meeting = page.locator('#plan .meeting');
    await expect(meeting).toHaveCount(1);
    const box = (await meeting.boundingBox())!;
    const desk = (await page.locator('.desk').first().boundingBox())!;
    expect(box.width).toBeCloseTo(2 * desk.width, 0);
    /* Each desk is where the puzzle thinks it is. */
    const plan = (await page.locator('#plan').boundingBox())!;
    for (const seat of Object.values(puzzle.seats)) {
      const { x, y, width, height } = (await cell(page, seat).boundingBox())!;
      expect(Math.floor((x + width / 2 - plan.x) / width)).toBe(seat % cols);
      expect(Math.floor((y + height / 2 - plan.y) / height)).toBe(Math.floor(seat / cols));
    }
    await solve(page, puzzle);
    await page.locator('#check').click();
    await expect(page.locator('#won')).toBeVisible();
    expect(errors).toEqual([]);
  });

test('a wrong plan shows the unhappy wishes, swapping two people fixes it', async ({ page }) => {
  await start(page, '2026-12-28');
  const puzzle = puzzleOf('2026-12-28');
  const [a, b] = puzzle.staff as [Person, Person];
  const swapped = { ...puzzle.seats, [a]: puzzle.seats[b], [b]: puzzle.seats[a] };
  await solve(page, { ...puzzle, seats: swapped });
  await page.locator('#check').click();
  await expect(page.locator('#status')).toContainText('nicht erfüllt');
  expect(await page.locator('label.broken').count()).toBeGreaterThan(0);
  await cell(page, swapped[a]).click();
  await cell(page, swapped[b]).click();
  await page.locator('#check').click();
  await expect(page.locator('#result')).toHaveValue(/2 Versuche/);
});

test('belongings move with their owner, and all empty desks look the same', async ({ page }) => {
  await start(page, '2026-12-28');
  const who = puzzleOf('2026-12-28').staff[0]!;
  const drawing = (el: Locator) => el.locator('svg').last().innerHTML();
  const desks = page.locator('.desk');
  const [first, second] = [desks.nth(0), desks.nth(1)];
  const empty = await drawing(first);
  for (const el of await desks.all()) expect(await drawing(el)).toBe(empty);
  await tray(page, who).click();
  await first.click();
  const own = await drawing(first);
  expect(own).not.toBe(empty);
  await first.click();
  await second.click();
  expect(await drawing(second)).toBe(own);
  expect(await drawing(first)).toBe(empty);
});

test('undo, clear and hints', async ({ page }) => {
  await start(page, '2027-01-02');
  const puzzle = puzzleOf('2027-01-02');
  const who = puzzle.staff[0]!;
  await tray(page, who).click();
  await cell(page, puzzle.seats[puzzle.staff[1]!]).click();
  await expect(tray(page, who)).toHaveCount(0);
  await page.locator('#undo').click();
  await expect(tray(page, who)).toHaveCount(1);
  await page.locator('#hint').click();
  await expect(page.locator('.fixed')).toHaveCount(0);
  expect(await page.locator('label.clue').count()).toBeGreaterThan(0);
  await expect(page.locator('#hint')).toHaveText('Auflösen');
  /* The first part of a hint survives a reload and still counts as one. */
  await page.reload();
  await expect(page.locator('#hint')).toHaveText('Auflösen');
  let hints = 0;
  for (; (await page.locator('.fixed').count()) < 2; hints++) {
    if (hints) await page.locator('#hint').click();
    await page.locator('#hint').click();
    await expect(page.locator('#hint')).toHaveText('Tipp');
  }
  const free = page.locator('.desk:not(.taken)').first();
  await page.locator('#tray button').first().click();
  await free.click();
  await expect(page.locator('.taken')).toHaveCount(3);
  await page.locator('#reset').click();
  await expect(page.locator('.taken')).toHaveCount(2);
  for (; (await page.locator('.fixed').count()) < puzzle.staff.length; hints++) {
    await page.locator('#hint').click();
    await page.locator('#hint').click();
  }
  await page.locator('#hint').click();
  await expect(page.locator('#status')).toContainText('Alle sitzen richtig');
  await page.locator('#check').click();
  await expect(page.locator('#result')).toHaveValue(new RegExp(` ${hints} Tipps`));
});

test('a hint is over when the player finds the answer', async ({ page }) => {
  await start(page, '2026-12-28');
  const puzzle = puzzleOf('2026-12-28');
  const who = nextStep(puzzle, [])!.who!;
  await page.locator('#hint').click();
  await expect(page.locator('#status')).toContainText('Schau dir');
  await tray(page, who).click();
  await cell(page, puzzle.seats[who]).click();
  await expect(page.locator('label.clue')).toHaveCount(0);
  await expect(page.locator('#hint')).toHaveText('Tipp');
  await expect(page.locator('.fixed')).toHaveCount(0);
});

test('on a day with an open wish the first hint is about that wish', async ({ page }) => {
  await start(page, '2026-12-27');
  await page.locator('#hint').click();
  await expect(page.locator('#status')).toContainText('passen nicht alle zusammen');
  await page.locator('#hint').click();
  await expect(page.locator('#wishes em')).toHaveText('Bleibt offen.');
  await expect(page.locator('.taken')).toHaveCount(0);
});

test('drag someone to a desk and back off the plan', async ({ page }) => {
  await start(page, '2026-12-28');
  const puzzle = puzzleOf('2026-12-28');
  const who = puzzle.staff[2]!;
  const target = cell(page, puzzle.seats[who]);
  const move = async (from: Locator, x: number, y: number) => {
    const box = (await from.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, y, { steps: 5 });
    await page.mouse.up();
  };
  const box = (await target.boundingBox())!;
  await move(tray(page, who), box.x + box.width / 2, box.y + box.height / 2);
  await expect(target).toHaveClass(/taken/);
  await expect(page.locator('#ghost')).toHaveCount(0);
  const status = (await page.locator('#status').boundingBox())!;
  await move(target, status.x + 20, status.y + 10);
  await expect(tray(page, who)).toHaveCount(1);
});

test('the first translated language of the browser counts until another is chosen', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'languages', { get: () => ['fr-FR', 'de-DE', 'en'] }),
  );
  await start(page, '2027-01-02');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.locator('#language').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('language, other days, ticks, and nothing is wider than the screen', async ({ page }) => {
  await start(page, '2027-01-02');
  await page.locator('#language').click();
  await expect(page.locator('h1')).toHaveText('Not Next to Kevin');
  await page.locator('[data-wish="0"]').check();
  await page.locator('#previous').click();
  await expect(page.locator('#weekday')).toContainText('Friday');
  await page.locator('#following').click();
  await expect(page.locator('#following')).toBeDisabled();
  await expect(page.locator('[data-wish="0"]')).toBeChecked();
  const tops = await page
    .locator('#tray button')
    .evaluateAll((all: HTMLElement[]) => new Set(all.map((b) => b.offsetTop)).size);
  expect(tops, 'the tray is one row').toBe(1);
  const wider = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(wider).toBe(false);
});

test('the calendar shows solved and open days, statistics, and opens a day', async ({ page }) => {
  const errors = await start(page, '2027-01-02');
  const puzzle = puzzleOf('2027-01-02');
  const day = (date: string) => page.locator(`[data-day="${date}"]`);
  const facts = page.locator('#calendar dd');
  await page.locator('#open-calendar').click();
  await expect(page.locator('#month')).toHaveText('Januar 2027');
  await expect(facts).toHaveText(['0', '–', '0']);
  await expect(page.locator('#month-following')).toBeDisabled();
  await expect(day('2027-01-03')).toBeDisabled();
  await page.locator('#calendar .main').click();

  await solve(page, puzzle);
  await page.locator('#check').click();
  await page.locator('#won form button').last().click();
  await page.locator('#open-calendar').click();
  await expect(day('2027-01-02')).toHaveAccessibleName('Samstag, 2.1.2027, gelöst');
  await expect(day('2027-01-01')).toHaveAccessibleName('Freitag, 1.1.2027, offen');
  await expect(facts).toHaveText(['1', /^\d+:\d\d$/, '1']);

  await page.locator('#month-previous').click();
  await expect(page.locator('#month')).toHaveText('Dezember 2026');
  await expect(page.locator('#month-previous')).toBeDisabled();
  await expect(page.locator('#days button')).toHaveCount(31);
  const wider = await page.locator('#calendar').evaluate((d) => d.scrollWidth > d.clientWidth);
  expect(wider).toBe(false);
  await day('2026-12-28').click();
  await expect(page.locator('#calendar')).toBeHidden();
  await expect(page.locator('#weekday')).toHaveText('Montag, 28.12.2026');

  await page.locator('#tray button').first().click();
  await page.locator('.desk:not(.taken)').first().click();
  await page.locator('#open-calendar').click();
  await expect(day('2026-12-28')).toHaveAccessibleName('Montag, 28.12.2026, angefangen');
  expect(errors).toEqual([]);
});

test('free play goes on after the daily puzzle and stays out of the calendar', async ({ page }) => {
  const errors = await start(page, '2026-12-28');
  await expect(page.locator('#more')).toBeHidden();
  await solve(page, puzzleOf('2026-12-28'));
  await page.locator('#check').click();
  await page.locator('#play-on').click();
  const level = (name: string) => page.locator(`[data-level="${name}"]`);
  await expect(level('hard')).toContainText('9 Personen');
  const wider = await page.locator('#free').evaluate((d) => d.scrollWidth > d.clientWidth);
  expect(wider).toBe(false);
  await level('easy').click();
  await expect(page.locator('#weekday')).toHaveText('Leicht');
  await expect(page.locator('#about')).toContainText('Freies Spiel 1');
  await expect(page.locator('#previous')).toBeDisabled();

  /* A started puzzle survives a reload. */
  const first = freePuzzle('easy', 1);
  const who = first.staff[0]!;
  await tray(page, who).click();
  await cell(page, first.seats[who]).click();
  await page.reload();
  await expect(page.locator('.taken')).toHaveCount(1);
  await solve(page, { ...first, staff: first.staff.slice(1) });
  await page.locator('#check').click();
  await expect(page.locator('#result')).toHaveValue(/Kevin 1 \(Freies Spiel: Leicht\)/);
  await expect(page.locator('#won dt')).toHaveText(['Zeit', 'Versuche', 'Tipps']);
  await page.locator('#play-on').click();
  await expect(page.locator('#about')).toContainText('Freies Spiel 2');

  await page.locator('#open-calendar').click();
  await expect(level('easy')).toContainText('Rätsel 2');
  await page.locator('#to-today').click();
  await expect(page.locator('#weekday')).toHaveText('Montag, 28.12.2026');
  expect(new URL(page.url()).hash).toBe('');
  await page.locator('#open-calendar').click();
  await expect(page.locator('#calendar dd').first()).toHaveText('1');
  expect(errors).toEqual([]);
});

test('free puzzles from before the new rooms stay as they were', async ({ page }) => {
  await start(page, '2026-12-28');
  await page.evaluate(() => (location.hash = '#free-easy-1'));
  await expect(page.locator('#about')).toContainText('Freies Spiel 1');
  await solve(page, freePuzzle('easy', 1, 1));
  await page.locator('#check').click();
  await expect(page.locator('#won')).toBeVisible();
  await page.locator('#play-on').click();
  await expect(page).toHaveURL('/#free4-easy-2');
});

test('a link opens a free puzzle, but leaves the own progress alone', async ({ page }) => {
  await start(page, '2026-12-28');
  await page.evaluate(() => (location.hash = '#free-hard-7'));
  await expect(page.locator('#weekday')).toHaveText('Schwer');
  await expect(page.locator('#about')).toContainText('Freies Spiel 7');
  await page.locator('#open-calendar').click();
  await expect(page.locator('[data-level="hard"]')).toContainText('Rätsel 1');
});

test.describe('shared link', () => {
  test.use({ serviceWorkers: 'block' });

  test('the copied result leads to the same puzzle', async ({ page, browser, baseURL }) => {
    /* Links are only shared from https, so serve the build under such an address. */
    const home = 'https://kevin.test/game/';
    const visit = async (visitor: Page, address: string, time: string) => {
      await visitor.route(`${home}**`, async (route) => {
        const url = route.request().url().replace(home, baseURL!);
        await route.fulfill({ response: await route.fetch({ url }) });
      });
      await visitor.clock.install({ time: new Date(time) });
      await visitor.goto(address);
      await visitor.locator('#welcome button').last().click();
    };
    await visit(page, `${home}?from=chat`, '2026-12-28T10:00:00');
    await solve(page, puzzleOf('2026-12-28'));
    await page.locator('#check').click();
    const link = (await page.locator('#result').inputValue()).split('\n').at(-1)!;
    expect(link).toBe(`${home}#2026-12-28`);

    await page.locator('#play-on').click();
    await page.locator('[data-level="easy"]').click();
    await solve(page, freePuzzle('easy', 1));
    await page.locator('#check').click();
    await expect(page.locator('#result')).toHaveValue(new RegExp(`${home}#free4-easy-1$`));

    /* The friend opens it two days later, in English. */
    const context = await browser.newContext({ locale: 'en-GB', serviceWorkers: 'block' });
    const friend = await context.newPage();
    await visit(friend, link, '2026-12-30T10:00:00');
    await expect(friend.locator('#weekday')).toHaveText('Monday, 28 Dec 2026');
    await expect(friend.locator('.taken')).toHaveCount(0);
    await context.close();
  });

  test('the address follows the day, and a link works in an open game', async ({ page }) => {
    const errors = await start(page, '2026-12-28');
    const weekday = page.locator('#weekday');
    const follow = (hash: string) => page.evaluate((h) => (location.hash = h), hash);
    await expect(page).toHaveURL('/');
    await page.locator('#previous').click();
    await expect(page).toHaveURL('/#2026-12-27');
    await page.reload();
    await expect(weekday).toHaveText('Sonntag, 27.12.2026');
    await page.locator('#following').click();
    await expect(page).toHaveURL('/');

    await page.locator('#help').click();
    await follow('#2026-12-24');
    await expect(page.locator('#rules')).toBeHidden();
    await expect(weekday).toHaveText('Donnerstag, 24.12.2026');

    for (const hash of ['#2026-11-30', '#2026-12-32', '#nonsense']) {
      await follow(hash);
      await expect(weekday).toHaveText('Montag, 28.12.2026');
      await expect(page).toHaveURL('/');
    }
    await follow('#2026-12-29');
    await expect(weekday).toHaveText('Montag, 28.12.2026');
    await expect(page.locator('#status')).toContainText('29.12.2026 ist bei dir noch nicht dran');
    expect(errors).toEqual([]);
  });
});
