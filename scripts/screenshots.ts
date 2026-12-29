/* Takes the pictures for the README: npm run screenshots. Needs the browser of Playwright. */
import { writeFileSync } from 'node:fs';
import en from '../src/lang/en.ts';
import { DESKTOP, PHONE, check, close, everyone, shoot, solve, type Shot } from './shoot.ts';

const take = async (file: string, shot: Shot) =>
  writeFileSync(`docs/${file}.png`, await shoot(shot));

await Promise.all([
  take('game', { viewport: DESKTOP }),
  take('game-dark', { viewport: DESKTOP, dark: true }),
  take('hint', { viewport: PHONE, act: (page) => page.locator('#hint').click() }),
  take('calendar', { viewport: PHONE, act: (page) => page.locator('#open-calendar').click() }),
  take('solved', { viewport: PHONE, seated: everyone, act: check }),
  ...Object.keys(en.styles).map((style) =>
    take(`style-${style}`, {
      viewport: PHONE,
      seated: everyone,
      style,
      act: solve,
      part: '#room',
    }),
  ),
]);
await close();
