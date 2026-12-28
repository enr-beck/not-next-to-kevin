/* Draws the app icons: npm run icons. Needs the browser of Playwright. */
import { chromium } from '@playwright/test';
import { person } from '../src/art.js';

const YELLOW = '#f5b82e';
/* Systems may crop a maskable icon to a circle of 80 %, so Kevin is smaller there. */
const icons = [
  { file: 'icon-192.png', size: 192, kevin: 0.88, radius: 0.2 },
  { file: 'icon-512.png', size: 512, kevin: 0.88, radius: 0.2 },
  { file: 'icon-maskable-512.png', size: 512, kevin: 0.76, radius: 0 },
  { file: 'apple-touch-icon.png', size: 180, kevin: 0.86, radius: 0 },
];

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
for (const { file, size, kevin, radius } of icons) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>
    body { margin: 0; }
    div { width: ${size}px; height: ${size}px; background: ${YELLOW}; overflow: hidden;
      border-radius: ${size * radius}px; display: flex; align-items: end; justify-content: center; }
    svg { width: ${kevin * 100}%; flex: none; }
  </style><div>${person('kevin', 'happy')}</div>`);
  await page.screenshot({ path: `public/icons/${file}`, omitBackground: true });
  await page.close();
}
await browser.close();
