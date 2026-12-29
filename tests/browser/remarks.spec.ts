/* What people say on Mondays and Fridays, next to Kevin and after a solved puzzle. */
import { expect, test, type Page } from '@playwright/test';
import de from '../../src/lang/de.ts';
import { likesKevin } from '../../src/remarks.ts';
import { puzzleOf } from '../../src/puzzle.ts';
import { adjacent, type Person } from '../../src/rules.ts';

const { moments } = de.jokes;
const start = async (page: Page, day: string) => {
  await page.clock.install({ time: new Date(`${day}T10:00:00`) });
  await page.goto('/');
  await page.locator('#welcome button').last().click();
};
const pick = (page: Page, who: Person) => page.locator(`#tray [data-who="${who}"]`).click();
const seat = async (page: Page, who: Person, cell: number) => {
  await pick(page, who);
  await page.locator(`[data-cell="${cell}"]`).click();
};
const remark = (page: Page) => page.locator('#status .remark');

for (const [day, moment] of [
  ['2026-12-28', 'monday'],
  ['2027-01-01', 'friday'],
] as const)
  test(`everyone comments on ${moment} while waiting for a desk`, async ({ page }) => {
    await start(page, day);
    for (const who of puzzleOf(day).staff) {
      await pick(page, who);
      await expect(page.locator('#status')).toContainText(de.place(de.names[who]));
      await expect(remark(page)).toContainText(moments[who][moment]);
    }
  });

test('on other days nobody comments on the day, but on landing next to Kevin', async ({ page }) => {
  const day = '2026-12-29';
  const { staff, wishes, room } = puzzleOf(day);
  await start(page, day);
  const desks = room.cells.flatMap((kind, i) => (kind === 'desk' ? [i] : []));
  const [a, b] = desks
    .flatMap((x) => desks.map((y) => [x, y] as const))
    .find(([x, y]) => adjacent(x, y, room.cols))!;
  const who = staff.find((p) => p !== 'kevin' && !wishes.some((w) => likesKevin(w, p)))!;
  await pick(page, who);
  await expect(remark(page)).toHaveCount(0);
  await page.locator(`[data-cell="${a}"]`).click();
  await expect(remark(page)).toHaveCount(0);
  await seat(page, 'kevin', b);
  await expect(remark(page)).toContainText(moments.kevin.nextToKevin);
  await page.locator('#undo').click();
  await expect(remark(page)).toHaveCount(0);
  await page.locator('#undo').click();
  await seat(page, 'kevin', b);
  await seat(page, who, a);
  await expect(remark(page)).toContainText(moments[who].nextToKevin);
  /* A hint is more important. */
  await page.locator('#hint').click();
  await expect(remark(page)).toHaveCount(0);
});

test('somebody has the last word after a solved puzzle', async ({ page }) => {
  const { staff, seats } = puzzleOf('2026-12-28');
  await start(page, '2026-12-28');
  for (const who of staff) await seat(page, who, seats[who]!);
  await page.locator('#check').click();
  const text = (await page.locator('#won .remark').textContent())!;
  expect(staff.flatMap((p) => moments[p].solved).some((line) => text.endsWith(line))).toBe(true);
});
