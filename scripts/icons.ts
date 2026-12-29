/* Draws the app icons: npm run icons. Needs the browser of Playwright.
   Kevin in the stationery style, on a sticky note on squared paper. */
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

/* Every icon is laid out in this many pixels and then enlarged. The pen keeps its width while drawing,
   so a smaller number means thicker lines. */
const SIDE = 60;
/* note: the part of the icon that the sticky note takes up. Systems may crop a maskable icon to a circle
   of 80 %, so it is smaller there. iPhones only round the corners. */
interface Icon {
  file: string;
  size: number;
  note: number;
  radius: number;
}
const icons: Icon[] = [
  { file: 'icon-192.png', size: 192, note: 0.84, radius: 0.2 },
  { file: 'icon-512.png', size: 512, note: 0.84, radius: 0.2 },
  { file: 'icon-maskable-512.png', size: 512, note: 0.64, radius: 0 },
  { file: 'apple-touch-icon.png', size: 180, note: 0.84, radius: 0 },
];

const html = ({ note, radius }: Icon) => `<!doctype html><style>
  html { background: none; }
  body { margin: 0; }
  #icon { width: ${SIDE}px; height: ${SIDE}px; border-radius: ${SIDE * radius}px; overflow: hidden;
    display: grid; place-items: center;
    background: linear-gradient(#9dbde0 0.8px, transparent 0) 0 3px / 9px 9px,
      linear-gradient(90deg, #9dbde0 0.8px, transparent 0) 3px 0 / 9px 9px, #fdfdf8; }
  #note { width: ${note * 100}%; aspect-ratio: 1; rotate: -4deg;
    filter: drop-shadow(0 1px 1px #1c2f8666); }
  #note div { height: 100%; overflow: hidden; border-radius: 1px 1px 9px 1px / 1px 1px 4px 1px;
    background: linear-gradient(#0000000f, transparent 22%), #ffe23d; }
  svg { display: block; width: 100%; }
</style><div id="icon"><div id="note"><div></div></div></div>
<script type="module">
  import { person } from '/art.ts';
  import { draw } from '/pen.ts';
  const note = document.querySelector('#note div');
  note.innerHTML = draw(person('kevin', 'happy'));
  /* Closer to the face than in the game, so that it can be recognised when small */
  note.firstChild.setAttribute('viewBox', '10 6 60 60');
  document.body.dataset.ready = '';
</script>`;

const server = await createServer({ server: { port: 4176, strictPort: true }, logLevel: 'warn' });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
for (const icon of icons) {
  const page = await browser.newPage({
    viewport: { width: SIDE, height: SIDE },
    deviceScaleFactor: icon.size / SIDE,
  });
  await page.route('**/icon.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: html(icon) }),
  );
  await page.goto('http://localhost:4176/icon.html');
  await page.locator('[data-ready]').waitFor();
  await page.screenshot({ path: `public/icons/${icon.file}`, omitBackground: true });
  await page.close();
}
await browser.close();
await server.close();
