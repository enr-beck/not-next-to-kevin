/* Puts everything softcapgames.com shows about the game into dist/website, after npm run build: texts, pictures and
   highlights from the changelogs. It is published with the game, and the website fetches it every night. The format is
   described in the README of softcapgames-website. The service worker does not know these files, players never load them. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { highlights, parseChangelog } from '../src/changelog.ts';
import { languages, type Language, type Texts } from '../src/lang/index.ts';
import {
  DESKTOP,
  PHONE,
  browser,
  check,
  close,
  everyone,
  shoot,
  solve,
  type Shot,
} from './shoot.ts';
import { texts } from './website-texts.ts';

const OUT = 'dist/website';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

/* The colours in the office change with the weekday. If all styles showed the same one, several would look alike.
   0 is Monday. */
const WEEKDAYS: Record<keyof Texts['styles'], number> = {
  pen: 5,
  classic: 0,
  collage: 3,
  spreadsheet: 2,
  fax: 4,
  stitch: 1,
  seventies: 1,
  clay: 6,
};
const inColours = (weekday: number) => async (page: Page) => {
  await solve(page);
  await page.evaluate((day) => (document.documentElement.dataset.weekday = day), `${weekday}`);
};

/* The browser turns the pictures into WebP, which is much smaller. */
const converter = await browser.newPage();
async function take(file: string, shot: Shot) {
  const png = (await shoot(shot)).toString('base64');
  const { url, width, height } = await converter.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')!.drawImage(image, 0, 0);
    return {
      url: canvas.toDataURL('image/webp', 0.85),
      width: image.width,
      height: image.height,
    };
  }, png);
  writeFileSync(`${OUT}/${file}.webp`, Buffer.from(url.split(',')[1]!, 'base64'));
  return { file: `${file}.webp`, width, height };
}

const english = readFileSync('CHANGELOG.md', 'utf8');
const changelogs: Record<Language, string> = {
  de: readFileSync('CHANGELOG.de.md', 'utf8'),
  en: english,
};

async function pageOf(language: Language) {
  const { alt, screens, gallery, ...rest } = texts[language];
  const labels = languages[language].styles;
  const styles = Object.keys(labels) as (keyof typeof labels)[];
  const phone = (name: keyof typeof screens, shot: Partial<Shot>) =>
    take(`${name}-${language}`, { viewport: PHONE, language, ...shot }).then((picture) => ({
      ...picture,
      alt: screens[name],
      caption: screens[name],
    }));
  const [picture, pictures, stylePictures] = await Promise.all([
    take(`game-${language}`, { viewport: DESKTOP, language, part: '#room' }),
    Promise.all([
      phone('hint', { act: (page) => page.locator('#hint').click() }),
      phone('solved', { seated: everyone, act: check }),
      phone('calendar', { act: (page) => page.locator('#open-calendar').click() }),
    ]),
    Promise.all(
      styles.map(async (style) => {
        const name = labels[style].replaceAll('\u00ad', '');
        const file = `style-${style}-${language}`;
        const shot = {
          viewport: PHONE,
          language,
          seated: everyone,
          style,
          act: inColours(WEEKDAYS[style]),
        };
        return { ...(await take(file, { ...shot, part: '#room' })), alt: name, caption: name };
      }),
    ),
  ]);
  return {
    ...rest,
    picture: { ...picture, alt },
    screens: pictures,
    gallery: { ...gallery, pictures: stylePictures },
    highlights: highlights(english, changelogs[language]),
  };
}

const page = {
  format: 1,
  updated: parseChangelog(english)[0]!.time,
  languages: Object.keys(languages),
  de: await pageOf('de'),
  en: await pageOf('en'),
};
writeFileSync(`${OUT}/page.json`, JSON.stringify(page, null, 2) + '\n');
await close();
console.log(`${OUT}: texts, pictures and ${page.en.highlights.length} highlights`);
