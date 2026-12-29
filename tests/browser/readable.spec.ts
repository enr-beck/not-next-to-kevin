/* What a look at all styles, light and dark, has shown to break easily. */
import { expect, test, type Page } from '@playwright/test';
import { STYLES } from '../../src/styles.ts';
import de from '../../src/lang/de.ts';
import { puzzleOf } from '../../src/puzzle.ts';

/* A Thursday with the longest job */
const DAY = '2027-01-14';
const puzzle = puzzleOf(DAY);

const start = async (page: Page, style: string, won = false) => {
  await page.clock.install({ time: new Date(`${DAY}T10:00:00`) });
  await page.addInitScript(
    (entries) => {
      for (const [key, value] of Object.entries(entries))
        localStorage.setItem(`not-next-to-kevin.${key}`, JSON.stringify(value));
    },
    {
      seenRules: true,
      style,
      [`v1.${DAY}`]: { seats: puzzle.seats, won, onTime: won, seconds: 60, results: [[true]] },
    },
  );
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-style', style);
  await page.evaluate(() => document.fonts.ready);
};

/* The contrast between the text of an element and its own background colour */
const contrast = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const canvas = document.createElement('canvas').getContext('2d')!;
      const luminance = (color: string) => {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data]
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const { color, backgroundColor } = getComputedStyle(el);
      if (backgroundColor === 'rgba(0, 0, 0, 0)') return null;
      const [a, b] = [luminance(color), luminance(backgroundColor)];
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });

for (const style of STYLES) {
  for (const colorScheme of ['light', 'dark'] as const)
    test(`${style}: solved days, buttons and the selected name are readable, ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await start(page, style);
      expect(await contrast(page, '#check')).toBeGreaterThanOrEqual(4.5);
      await page.locator('.desk.taken').first().click();
      /* In the spreadsheet the whole cell has the colour, and the name none of its own. */
      if (style !== 'spreadsheet')
        expect(await contrast(page, '.desk.selected span')).toBeGreaterThanOrEqual(4.5);
      await page.locator('.desk.selected').click();

      await page.locator('#check').click();
      await page.locator('#won form button').last().click();
      await page.locator('#open-calendar').click();
      expect(await contrast(page, '.days .solved')).toBeGreaterThanOrEqual(4.5);
      const background = (selector: string) =>
        page
          .locator(selector)
          .first()
          .evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(await background('.days .solved')).not.toBe(
        await background('.days button:not(.solved, :disabled)'),
      );
    });

  test(`${style}: everything has room on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await start(page, style);
    const lines = await page.locator('#weekday').evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
    });
    expect(lines, 'lines of the date').toBe(1);
    const outside = await page.locator('.face').evaluateAll((all) =>
      all
        .filter((face) => {
          const range = document.createRange();
          range.selectNodeContents(face.querySelector('span')!);
          return range.getBoundingClientRect().right > face.getBoundingClientRect().right + 1;
        })
        .map((face) => face.textContent),
    );
    expect(outside).toEqual([]);

    await page.locator('#help').click();
    await expect(page.locator('#rules h2')).toBeInViewport();
    expect(await page.locator('#rules').evaluate((el) => el.scrollTop)).toBe(0);
  });
}

test('a solved puzzle still says so after a reload and in another language', async ({ page }) => {
  await start(page, 'pen', true);
  await expect(page.locator('#status')).toHaveText(de.won);
  await page.locator('#language').click();
  await expect(page.locator('#status')).not.toContainText('Check the plan');
});

test('the shadow of a desk is not much wider than the desk, even in a wide cell', async ({
  page,
}) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await start(page, 'pen');
  const { shadow, row } = await page
    .locator('.desk')
    .first()
    .evaluate((el) => ({
      shadow: parseFloat(getComputedStyle(el, '::before').width),
      row: el.clientHeight,
    }));
  /* The drawing of a desk is 0.95 times as wide as its row is high. */
  expect(shadow).toBeLessThan(row * 1.2);
});
