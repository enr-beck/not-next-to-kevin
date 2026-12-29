/* The room around the puzzle: colours of the weekday and the view out of the windows. */
import { expect, test, type Page } from '@playwright/test';

const start = async (page: Page, time: string, hash = '') => {
  await page.clock.install({ time: new Date(time) });
  await page.goto(`/${hash}`);
  await page.locator('#welcome button').last().click();
};

for (const colorScheme of ['light', 'dark'] as const)
  test(`names are readable on the carpet of every weekday, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await start(page, '2027-01-03T12:00:00');
    const seen = new Set();
    for (let i = 0; i < 7; i++) {
      const { carpet, contrasts } = await page.evaluate(() => {
        const probe = document.body.appendChild(document.createElement('i'));
        const luminance = (color: string) => {
          probe.style.color = color;
          const [r, g, b] = getComputedStyle(probe)
            .color.match(/[\d.]+/g)!
            .map((v) => +v / 255)
            .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
        };
        const colors = ['var(--carpet)', 'var(--carpet-2)'];
        const contrasts = colors.map((c) => 1.05 / (luminance(c) + 0.05));
        const carpet = getComputedStyle(probe).color;
        probe.remove();
        return { carpet, contrasts };
      });
      seen.add(carpet);
      expect(Math.min(...contrasts), `weekday ${i}`).toBeGreaterThanOrEqual(4.5);
      if (i < 6) await page.locator('#previous').click();
    }
    expect(seen.size).toBe(7);
  });

test('it gets dark outside while the game is open, and moves do not restart the snow', async ({
  page,
}) => {
  await start(page, '2026-12-28T15:20:00');
  const windows = page.locator('#windows');
  await expect(windows).toHaveAttribute('data-light', 'day');
  await expect(windows.locator('.snow')).toHaveCount(3);
  await windows
    .locator('.snow')
    .first()
    .evaluate((el) => (el.id = 'same'));
  await page.locator('#tray button').first().click();
  await page.locator('.desk:not(.taken)').first().click();
  await expect(page.locator('#same')).toHaveCount(1);
  await page.clock.fastForward('02:00:00');
  await expect(windows).toHaveAttribute('data-light', 'night');
  await expect(windows.locator('.pigeon')).toHaveCount(0);
});

test('the pigeon does not push a window aside', async ({ page }) => {
  await start(page, '2026-12-28T12:00:00');
  await expect(page.locator('.pigeon')).toHaveCount(1);
  const tops = await page
    .locator('#windows > *')
    .evaluateAll((all) => all.map((el) => el.getBoundingClientRect().top));
  expect(new Set(tops).size).toBe(1);
  const lefts = await page
    .locator('#windows > span')
    .evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().left)));
  expect(new Set(lefts).size).toBe(3);
});

test('free puzzles have colours and a view too', async ({ page }) => {
  await start(page, '2026-12-28T12:00:00', '#free-hard-3');
  await expect(page.locator('html')).toHaveAttribute('data-weekday', '3');
  await expect(page.locator('#windows > span')).toHaveCount(4);
});

test('nothing moves outside for those who prefer it that way', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page, '2026-12-28T12:00:00');
  await expect(page.locator('.pigeon')).toBeInViewport();
  const moving = await page
    .locator('#windows')
    .evaluate((el) => el.getAnimations({ subtree: true }).length);
  expect(moving).toBe(0);
});

test('everything in the office stands on the floor and meets its shadow', async ({ page }) => {
  await start(page, '2027-02-28T12:00:00');
  const seen = new Set<string>();
  for (const day of ['2027-02-28', '2026-12-29']) {
    await page.goto(`/#${day}`);
    await expect(page.locator('#plan .palm')).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => location.hash || '#2027-02-28')).toBe(`#${day}`);
    const objects = await page.locator('#plan .object').evaluateAll((all) =>
      all.map((el) => {
        const drawing = [...el.querySelectorAll('svg path, svg rect')];
        const foot = Math.max(...drawing.map((part) => part.getBoundingClientRect().bottom));
        const shadow = getComputedStyle(el, '::before');
        const end = el.getBoundingClientRect().bottom - parseFloat(shadow.bottom);
        return { kind: el.classList[1]!, foot, top: end - parseFloat(shadow.height), end };
      }),
    );
    for (const { kind, foot, top, end } of objects) {
      seen.add(kind);
      expect(foot, kind).toBeGreaterThan(top);
      expect(foot, kind).toBeLessThan(end);
    }
  }
  expect([...seen].sort()).toEqual(['boss', 'coffee', 'meeting', 'palm', 'printer']);
});
