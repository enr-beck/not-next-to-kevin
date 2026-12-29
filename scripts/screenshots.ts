/* Takes the pictures for the README: npm run screenshots. Needs the browser of Playwright. */
import { readFileSync } from 'node:fs';
import { chromium, type Page, type ViewportSize } from '@playwright/test';
import { preview } from 'vite';
import { addDays, puzzleOf } from '../src/puzzle.ts';
import { parseChangelog } from '../src/changelog.ts';
import en from '../src/lang/en.ts';
import type { Seats } from '../src/rules.ts';
import type { Game } from '../src/store.ts';

/* A past day, so that no picture gives away a puzzle that is still to come. */
const DAY = '2026-12-18';
/* So that no picture points out unread versions */
const NEWEST = parseChangelog(readFileSync('CHANGELOG.md', 'utf8'))[0]!.version;
const DESKTOP = { width: 1160, height: 800 };
const PHONE = { width: 390, height: 780 };

const puzzle = puzzleOf(DAY);
const everyone = puzzle.staff.length;
const server = await preview({ preview: { port: 4175, strictPort: true }, logLevel: 'warn' });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });

/* The saves of a player: `seated` people already have a desk, and the days before are solved. */
function saves(seated: number, style?: string) {
  const game = (seats: Seats, won: boolean): Partial<Game> => ({
    seats,
    won,
    onTime: won,
    seconds: 200,
    results: [],
  });
  const seats = Object.fromEntries(puzzle.staff.slice(0, seated).map((p) => [p, puzzle.seats[p]]));
  const days: Record<string, Partial<Game>> = { [DAY]: game(seats, false) };
  for (let n = 1; n < 18; n++)
    if (n !== 6 && n !== 13)
      days[addDays(DAY, -n)] = { ...game({}, true), seconds: 180 + ((n * 67) % 240) };
  return {
    seenRules: true,
    seenVersion: NEWEST,
    language: 'en',
    style,
    ...Object.fromEntries(Object.entries(days).map(([day, save]) => [`v1.${day}`, save])),
  };
}

interface Shot {
  viewport: ViewportSize;
  seated?: number;
  style?: string;
  dark?: boolean;
  /* What happens before the picture is taken */
  act?: (page: Page) => Promise<void>;
  /* Selector of the only element to show */
  part?: string;
}
async function shoot(file: string, { viewport, seated = 3, style, dark, act, part }: Shot) {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: 2,
    colorScheme: dark ? 'dark' : 'light',
    reducedMotion: 'reduce',
  });
  await page.clock.install({ time: new Date(`${DAY}T10:00:00`) });
  await page.addInitScript(
    (entries) => {
      for (const [key, value] of Object.entries(entries))
        localStorage.setItem(`not-next-to-kevin.${key}`, JSON.stringify(value));
    },
    saves(seated, style),
  );
  await page.goto('http://localhost:4175/');
  await page.locator('.desk').first().waitFor();
  await act?.(page);
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(0, 0);
  await (part ? page.locator(part) : page).screenshot({ path: `docs/${file}.png` });
  await page.close();
}

const solve = async (page: Page) => {
  await page.locator('#check').click();
  await page.locator('#won form button').last().click();
};

await Promise.all([
  shoot('game', { viewport: DESKTOP }),
  shoot('game-dark', { viewport: DESKTOP, dark: true }),
  shoot('hint', { viewport: PHONE, act: (page) => page.locator('#hint').click() }),
  shoot('calendar', { viewport: PHONE, act: (page) => page.locator('#open-calendar').click() }),
  shoot('solved', {
    viewport: PHONE,
    seated: everyone,
    act: (page) => page.locator('#check').click(),
  }),
  ...Object.keys(en.styles).map((style) =>
    shoot(`style-${style}`, {
      viewport: PHONE,
      seated: everyone,
      style,
      act: solve,
      part: '#room',
    }),
  ),
]);
await browser.close();
await server.close();
