/* The art styles to choose from. A style draws the SVG text of the drawings again and brings its own
   style sheet, which only applies below :root[data-style='…']. The others are only loaded when needed. */
const LOADERS = {
  classic: async () => ({ draw: (html) => html }),
  pen: () => import('./pen.js'),
  collage: () => import('./collage.js'),
};
/* The colour of the browser around the page, in light and dark mode */
const COLORS = {
  classic: ['#f5b82e', '#12302f'],
  pen: ['#fdfdf8', '#18265c'],
  collage: ['#f5b82e', '#12302f'],
};
export const STYLES = Object.keys(LOADERS);
/* auto: as the device or the browser wants it */
export const THEMES = ['auto', 'light', 'dark'];

/* An unknown style or one that cannot be loaded becomes the classic one. */
export async function loadStyle(id) {
  try {
    return { id, title: (text) => text, ...(await LOADERS[id]()) };
  } catch {
    return loadStyle('classic');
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
