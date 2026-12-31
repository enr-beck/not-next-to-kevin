/* The art styles: they change how the game looks, and nothing else. */
import { expect, test, type Page } from '@playwright/test';
import de from '../../src/lang/de.ts';
import { puzzleOf } from '../../src/puzzle.ts';
import type { Person } from '../../src/rules.ts';
import { MOVING } from './moving.ts';

const DAY = '2026-12-28';
const { staff, seats } = puzzleOf(DAY);

const start = async (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: new Date(`${DAY}T10:00:00`) });
  await page.goto('/');
  await page.locator('#welcome button').last().click();
  return errors;
};
const choose = async (page: Page, style: string) => {
  await page.locator('#open-styles').click();
  await page.locator(`[data-style-id="${style}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('data-style', style);
};
const seat = async (page: Page, who: Person) => {
  await page.locator(`#tray [data-who="${who}"]`).click();
  await page.locator(`[data-cell="${seats[who]}"]`).click();
};
const kevin = (page: Page) => page.locator('#wishes [data-who="kevin"] svg').innerHTML();

test.describe('with movement', () => {
  test.use(MOVING);

  for (const style of ['classic', 'collage', 'spreadsheet', 'fax', 'stitch', 'seventies', 'clay'])
    test(`${style}: keeps the game, stays after a reload and can be solved`, async ({ page }) => {
      const errors = await start(page);
      await expect(page.locator('html')).toHaveAttribute('data-style', 'pen');
      const before = await kevin(page);
      await seat(page, staff[0]!);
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
      /* The party lasts 2.8 seconds. */
      await page.clock.fastForward(3000);
      await expect(page.locator('#won')).toBeVisible();
      await page.locator('#won form button').last().click();

      await choose(page, 'pen');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-style', 'pen');
      expect(errors).toEqual([]);
    });

  test('every style blinks, and moves do not restart the snow', async ({ page }) => {
    await start(page);
    await seat(page, staff[0]!);
    for (const style of [
      'pen',
      'classic',
      'collage',
      'spreadsheet',
      'fax',
      'stitch',
      'seventies',
      'clay',
    ]) {
      await choose(page, style);
      const names = await page
        .locator('.taken')
        .evaluate((el) =>
          el.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName),
        );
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
});

test('spreadsheet: the bar shows the cell of the selected person, other styles have none', async ({
  page,
}) => {
  await start(page);
  await expect(page.locator('#edges')).toBeEmpty();
  await choose(page, 'spreadsheet');
  const { cols, cells } = puzzleOf(DAY).room;
  const cell = page.locator('.formula b');
  const formula = page.locator('.formula span');
  await expect(page.locator('.letters i')).toHaveCount(cols);
  await expect(page.locator('.numbers i')).toHaveCount(cells.length / cols);
  await expect(formula).toHaveText('=NICHT(NEBEN("Kevin"))');

  await page.locator('#tray [data-who="kevin"]').click();
  await expect(cell).toHaveText('#NV');
  await page.locator(`[data-cell="${seats.kevin}"]`).click();
  await page.locator(`[data-cell="${seats.kevin}"]`).click();
  const [column, row] = [
    'ABCDEF'[seats.kevin! % cols]!,
    Math.floor(seats.kevin! / cols) + 1,
  ] as const;
  await expect(cell).toHaveText(`${column}${row}`);
  await expect(formula).toHaveText('=PLATZ("Kevin")');
  await expect(page.locator('.letters .on')).toHaveText(column);
  await expect(page.locator('.numbers .on')).toHaveText(`${row}`);
  /* Letters and numbers stand exactly above and beside the cell. */
  const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
  const [desk, letter, number] = await Promise.all([
    box(`[data-cell="${seats.kevin}"]`),
    box('.letters .on'),
    box('.numbers .on'),
  ]);
  expect(Math.abs(desk.x - letter.x)).toBeLessThan(2);
  expect(Math.abs(desk.y - number.y)).toBeLessThan(2);
});

/* What stands on what: [where, colour of the text, colour behind it] */
type Text = [selector: string, front: string, back: string];
const TEXTS: Record<string, Record<string, Text>> = {
  spreadsheet: {
    cells: ['#plan', 'var(--ink)', 'var(--cells)'],
    band: ['#plan', 'var(--ink)', 'var(--band)'],
    heads: ['#room', 'var(--soft)', 'var(--head)'],
    jokes: ['#wishes li', 'var(--soft)', 'var(--paper)'],
    button: ['#tools', 'var(--on-accent)', 'var(--accent)'],
    bar: ['header', '#fff', 'var(--bar)'],
  },
  stitch: {
    fabric: ['#plan', 'var(--ink)', 'var(--fabric)'],
    wallpaper: ['body', 'var(--ink)', 'var(--stripe)'],
    title: ['#title', 'var(--accent)', 'var(--stripe)'],
    jokes: ['#wishes li', 'var(--soft)', 'var(--paper)'],
    button: ['#tools', 'var(--on-accent)', 'var(--accent)'],
    'frame of a chosen desk': ['#plan', 'var(--mark-edge)', 'var(--fabric)'],
    'frame of a free desk': ['#plan', 'var(--yarn)', 'var(--fabric)'],
  },
  seventies: {
    carpet: ['#plan', '#fffaec', 'var(--carpet)'],
    'dark circles': ['#plan', '#fffaec', 'var(--carpet-2)'],
    'middle of the circles': ['#plan', '#fffaec', 'var(--ring)'],
    title: ['header', 'var(--accent)', 'var(--petal)'],
    status: ['#desktop', 'var(--ink)', 'var(--petal)'],
    jokes: ['#wishes li', 'var(--soft)', 'var(--paper)'],
    button: ['#tools', 'var(--on-accent)', 'var(--accent)'],
  },
  clay: {
    floor: ['#plan', 'var(--ink)', 'var(--carpet)'],
    'other tiles': ['#plan', 'var(--ink)', 'var(--carpet-2)'],
    status: ['#desktop', 'var(--ink)', 'var(--wall)'],
    ...Object.fromEntries(
      [1, 2, 3, 4].flatMap((n) => {
        const card = `#wishes li:nth-child(${n})`;
        return [
          [`jokes on card ${n}`, [card, 'var(--soft)', 'var(--paper)']] as const,
          [`names on card ${n}`, [card, 'var(--accent)', 'var(--paper)']] as const,
        ];
      }),
    ),
    clue: ['#wishes li', 'light-dark(#8f2015, #ffd0c4)', 'light-dark(#ffd877, #7a5a14)'],
    button: ['#tools', 'var(--on-accent)', 'var(--accent)'],
  },
};
for (const [style, colorScheme] of Object.keys(TEXTS).flatMap((style) => [
  [style, 'light'] as const,
  [style, 'dark'] as const,
]))
  test(`${style}: all text is readable on every weekday, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await start(page);
    await choose(page, style);
    for (let day = 0; day < 7; day++) {
      const contrasts = await page.evaluate(
        ([day, texts]) => {
          document.documentElement.dataset.weekday = String(day);
          const canvas = document.createElement('canvas').getContext('2d')!;
          const luminance = (el: Element, color: string) => {
            const probe = el.appendChild(document.createElement('i'));
            probe.style.cssText = `color: ${color} !important; transition: none`;
            canvas.fillStyle = getComputedStyle(probe).color;
            probe.remove();
            canvas.fillRect(0, 0, 1, 1);
            const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data]
              .map((v) => v / 255)
              .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
          };
          const contrast = (selector: string, front: string, back: string) => {
            const el = document.querySelector(selector)!;
            const [a, b] = [luminance(el, front), luminance(el, back)];
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          };
          const label = document.querySelector('#wishes label span')!;
          label.innerHTML = '<b>Kevin</b> <b>Gisela</b>';
          const names = [...label.children].map((b) =>
            contrast('#wishes li', getComputedStyle(b).color, 'var(--paper)'),
          );
          const others = Object.entries(texts).map(([what, text]) => [what, contrast(...text)]);
          return { names: Math.min(...names), ...Object.fromEntries(others) };
        },
        [day, TEXTS[style]!] as const,
      );
      for (const [what, contrast] of Object.entries(contrasts))
        expect(contrast, `${what} on weekday ${day}`).toBeGreaterThanOrEqual(4.5);
    }
  });

test('fax: ticked wishes get a stamp, and the line on top counts who has a desk', async ({
  page,
}) => {
  await start(page);
  await choose(page, 'fax');
  const sender = page.locator('.sender');
  await expect(sender).toContainText('28.12.2026');
  await expect(sender).toContainText('An: alle');
  await expect(sender).toContainText(`S. 0/${staff.length}`);
  await seat(page, 'kevin');
  await expect(sender).toContainText(`S. 1/${staff.length}`);
  await page.locator('#wishes [data-who="kevin"]').click();
  await expect(sender).toContainText('An: Kevin');

  const stamp = () =>
    page
      .locator('#wishes label')
      .first()
      .evaluate((el) => {
        const { content, opacity } = getComputedStyle(el, '::after');
        return { text: content.includes('Erledigt'), visible: +opacity > 0.5 };
      });
  expect(await stamp()).toEqual({ text: true, visible: false });
  await page.locator('#wishes input').first().check();
  await expect.poll(stamp).toEqual({ text: true, visible: true });
});

for (const colorScheme of ['light', 'dark'] as const)
  test(`fax: the text is readable, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await start(page);
    await choose(page, 'fax');
    const contrasts = await page.evaluate(() => {
      const canvas = document.createElement('canvas').getContext('2d')!;
      const luminance = (el: Element, name: string) => {
        const probe = el.appendChild(document.createElement('i'));
        probe.style.cssText = `color: var(${name}) !important; transition: none`;
        canvas.fillStyle = getComputedStyle(probe).color;
        probe.remove();
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data]
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      return ['#plan', '#wishes', '#styles'].flatMap((selector) =>
        ['--ink', '--soft'].map((name) => {
          const el = document.querySelector(selector)!;
          const [a, b] = [luminance(el, name), luminance(el, '--paper')];
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        }),
      );
    });
    for (const contrast of contrasts) expect(contrast).toBeGreaterThanOrEqual(7);
  });

test('fax: nobody looks like anybody else, and there is no colour', async ({ page }) => {
  await start(page);
  await choose(page, 'fax');
  /* How a head looks without its shirt: hair, skin and glasses */
  const heads = await page
    .locator('#wishes .face svg')
    .evaluateAll((all) =>
      all.map((svg) => [...svg.querySelectorAll('.head')].map((g) => g.innerHTML).join('')),
    );
  expect(new Set(heads).size).toBe(staff.length);
  const colors = await page
    .locator('#plan path, #wishes path, #windows path')
    .evaluateAll((all) => [
      ...new Set(
        all
          .flatMap((el) => [getComputedStyle(el).fill, getComputedStyle(el).stroke])
          .filter((color) => color.startsWith('rgb')),
      ),
    ]);
  expect(colors.sort()).toEqual(['rgb(251, 250, 245)', 'rgb(27, 26, 31)']);
});

test('an unknown style in the save becomes the default', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('not-next-to-kevin.style', '"comic"'));
  const errors = await start(page);
  await expect(page.locator('html')).toHaveAttribute('data-style', 'pen');
  await page.locator('#open-styles').click();
  /* The person and the desk of every style */
  await expect(page.locator('.samples svg')).toHaveCount(2 * Object.keys(de.styles).length);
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
    page
      .locator('meta[name=theme-color]')
      .evaluateAll((all: HTMLMetaElement[]) => all.map((meta) => meta.content));
  const switchTo = (name: string) => page.getByRole('radio', { name }).check({ force: true });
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

/* The build puts the logos into the stylesheet, so only the difference shows which one it is */
test('the logo of the studio matches style and dark mode', async ({ page }) => {
  await start(page);
  const logo = page.getByRole('img', { name: 'Soft Cap Games' });
  await expect(logo).toBeVisible();
  const picture = () => logo.evaluate((e) => getComputedStyle(e).backgroundImage);
  const light = await picture();
  await choose(page, 'clay');
  const sticker = await picture();
  await page.emulateMedia({ colorScheme: 'dark' });
  const dark = await picture();
  expect(new Set([light, sticker, dark]).size).toBe(3);
  for (const url of [light, sticker, dark]) expect(url).toContain('url(');
});
