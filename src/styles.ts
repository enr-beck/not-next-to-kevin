/* The art styles to choose from. A style draws the SVG text of the drawings again and brings its own
   style sheet, which only applies below :root[data-style='…']. The default one is part of the page, and
   src/index.html already wears it, so that nothing else flashes up. The others are
   loaded when needed. */
import * as pen from './pen.js';

export const DEFAULT = 'pen';
const LOADERS = {
  pen: async () => pen,
  classic: async () => ({ draw: (html) => html }),
  collage: () => import('./collage.js'),
  spreadsheet: () => import('./spreadsheet.js'),
  fax: () => import('./fax.js'),
  stitch: () => import('./stitch.js'),
  seventies: () => import('./seventies.js'),
  clay: () => import('./clay.js'),
};
/* The colour of the browser around the page, in light and dark mode */
const COLORS = {
  pen: ['#fdfdf8', '#18265c'],
  classic: ['#f5b82e', '#12302f'],
  collage: ['#f5b82e', '#12302f'],
  spreadsheet: ['#17703f', '#10402a'],
  fax: ['#efede6', '#141417'],
  stitch: ['#d9e2d0', '#20292a'],
  seventies: ['#f7e8c9', '#2a170f'],
  clay: ['#f5a79d', '#3a2430'],
};
export const STYLES = Object.keys(LOADERS);
/* auto: as the device or the browser wants it */
export const THEMES = ['auto', 'light', 'dark'];

/* An unknown style or one that cannot be loaded becomes the default. */
export async function loadStyle(id) {
  try {
    return { id, title: (text) => text, edges: () => '', ...(await LOADERS[id]()) };
  } catch {
    return loadStyle(DEFAULT);
  }
}

/* Separate from the style, so that the page is dark at once while a style is still loading. */
export function setTheme(theme) {
  const { dataset } = document.documentElement;
  if (theme === 'light' || theme === 'dark') dataset.theme = theme;
  else delete dataset.theme;
}

export function wear({ id }) {
  const { dataset } = document.documentElement;
  dataset.style = id;
  const [light, dark] = COLORS[id];
  const colors = { light: [light, light], dark: [dark, dark] }[dataset.theme] ?? [light, dark];
  document
    .querySelectorAll('meta[name=theme-color]')
    .forEach((meta, i) => (meta.content = colors[i]));
}
