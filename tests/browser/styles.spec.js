/* The art styles: they change how the game looks, and nothing else. */
import { expect, test } from '@playwright/test';
import { puzzleOf } from '../../src/puzzle.js';

const DAY = '2026-12-28';
const { staff, seats } = puzzleOf(DAY);

const start = async (page) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: new Date(`${DAY}T10:00:00`) });
  await page.goto('/');
  await page.locator('#rules button').click();
  return errors;
};
const choose = async (page, style) => {
  await page.locator('#open-styles').click();
  await page.locator(`[data-style-id="${style}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('data-style', style);
};
const seat = async (page, who) => {
  await page.locator(`#tray [data-who="${who}"]`).click();
  await page.locator(`[data-cell="${seats[who]}"]`).click();
};
const kevin = (page) => page.locator('#wishes [data-who="kevin"] svg').innerHTML();

for (const style of ['classic', 'collage', 'spreadsheet', 'fax', 'stitch'])
  test(`${style}: keeps the game, stays after a reload and can be solved`, async ({ page }) => {
    const errors = await start(page);
    await expect(page.locator('html')).toHaveAttribute('data-style', 'pen');
    const before = await kevin(page);
    await seat(page, staff[0]);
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
    await expect(page.locator('#won')).toBeVisible();
    await page.locator('#won form button').last().click();

    await choose(page, 'pen');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-style', 'pen');
    expect(errors).toEqual([]);
  });

test('every style blinks, and moves do not restart the snow', async ({ page }) => {
  await start(page);
  await seat(page, staff[0]);
  for (const style of ['pen', 'classic', 'collage', 'spreadsheet', 'fax', 'stitch']) {
    await choose(page, style);
    const names = await page
      .locator('.taken')
      .evaluate((el) => el.getAnimations({ subtree: true }).map((a) => a.animationName));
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
  const [column, row] = ['ABCDEF'[seats.kevin % cols], Math.floor(seats.kevin / cols) + 1];
  await expect(cell).toHaveText(`${column}${row}`);
  await expect(formula).toHaveText('=PLATZ("Kevin")');
  await expect(page.locator('.letters .on')).toHaveText(column);
  await expect(page.locator('.numbers .on')).toHaveText(`${row}`);
  /* Letters and numbers stand exactly above and beside the cell. */
  const box = (selector) => page.locator(selector).boundingBox();
  const [desk, letter, number] = await Promise.all(
    [`[data-cell="${seats.kevin}"]`, '.letters .on', '.numbers .on'].map(box),
  );
  expect(Math.abs(desk.x - letter.x)).toBeLessThan(2);
  expect(Math.abs(desk.y - number.y)).toBeLessThan(2);
});

/* The contrast of two colours, both also as variables of a style, at one place of the page.
   Runs in the page. */
const contrastOf = ({ selector, front, back }) => {
  const el = document.querySelector(selector);
  const canvas = document.createElement('canvas').getContext('2d');
  const [a, b] = [front, back].map((color) => {
    const probe = el.appendChild(document.createElement('i'));
    probe.style.cssText = `color: ${color} !important; transition: none`;
    canvas.fillStyle = getComputedStyle(probe).color;
    probe.remove();
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data]
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  });
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

for (const colorScheme of ['light', 'dark'])
  test(`cross-stitch: text and seams are easy to see, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await start(page);
    await choose(page, 'stitch');
    const name = await page
      .locator('#wishes label b')
      .first()
      .evaluate((el) => getComputedStyle(el).color);
    const pairs = [
      ['#plan', 'var(--ink)', 'var(--fabric)', 4.5],
      ['body', 'var(--ink)', 'var(--stripe)', 4.5],
      ['#title', 'var(--accent)', 'var(--stripe)', 4.5],
      ['#wishes li', 'var(--soft)', 'var(--paper)', 4.5],
      ['#wishes li', name, 'var(--paper)', 4.5],
      ['#tools', 'var(--on-accent)', 'var(--accent)', 4.5],
      ['#plan', 'var(--mark-edge)', 'var(--fabric)', 3],
    ];
    for (let day = 0; day < 7; day++) pairs.push([day, 'var(--yarn)', 'var(--fabric)', 3]);
    for (const [place, front, back, least] of pairs) {
      const weekday = typeof place === 'number';
      if (weekday)
        await page.evaluate((day) => (document.documentElement.dataset.weekday = day), place);
      const selector = weekday ? '#plan' : place;
      const contrast = await page.evaluate(contrastOf, { selector, front, back });
      expect(contrast, `${front} on ${back} at ${place}`).toBeGreaterThanOrEqual(least);
    }
  });

for (const colorScheme of ['light', 'dark'])
  test(`spreadsheet: all text is readable on every weekday, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await start(page);
    await choose(page, 'spreadsheet');
    for (let day = 0; day < 7; day++) {
      const contrasts = await page.evaluate((day) => {
        document.documentElement.dataset.weekday = day;
        const canvas = document.createElement('canvas').getContext('2d');
        const luminance = (el, color) => {
          const probe = el.appendChild(document.createElement('i'));
          probe.style.cssText = `color: ${color} !important; transition: none`;
          canvas.fillStyle = getComputedStyle(probe).color;
          probe.remove();
          canvas.fillRect(0, 0, 1, 1);
          const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data]
            .map((v) => v / 255)
            .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const contrast = (selector, front, back) => {
          const el = document.querySelector(selector);
          const [a, b] = [front, back].map((color) => luminance(el, color));
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        };
        const name = document.querySelector('#wishes label b');
        return {
          cells: contrast('#plan', 'var(--ink)', 'var(--cells)'),
          band: contrast('#plan', 'var(--ink)', 'var(--band)'),
          heads: contrast('#room', 'var(--soft)', 'var(--head)'),
          jokes: contrast('#wishes li', 'var(--soft)', 'var(--paper)'),
          names: contrast('#wishes li', getComputedStyle(name).color, 'var(--paper)'),
          button: contrast('#tools', 'var(--on-accent)', 'var(--accent)'),
          bar: contrast('header', '#fff', 'var(--bar)'),
        };
      }, day);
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

for (const colorScheme of ['light', 'dark'])
  test(`fax: the text is readable, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await start(page);
    await choose(page, 'fax');
    const contrasts = await page.evaluate(() => {
      const canvas = document.createElement('canvas').getContext('2d');
      const luminance = (el, name) => {
        const probe = el.appendChild(document.createElement('i'));
        probe.style.cssText = `color: var(${name}) !important; transition: none`;
        canvas.fillStyle = getComputedStyle(probe).color;
        probe.remove();
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data]
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      return ['#plan', '#wishes', '#styles'].flatMap((selector) =>
        ['--ink', '--soft'].map((name) => {
          const el = document.querySelector(selector);
          const [a, b] = [name, '--paper'].map((color) => luminance(el, color));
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
  await expect(page.locator('.samples svg')).toHaveCount(12);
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
    page.locator('meta[name=theme-color]').evaluateAll((all) => all.map((meta) => meta.content));
  const switchTo = (name) => page.getByRole('radio', { name }).check({ force: true });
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
