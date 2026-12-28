/* The art styles to choose from. A style draws the SVG text of the drawings again and brings its own
   style sheet, which only applies below :root[data-style='…']. The others are only loaded when needed. */
const LOADERS = {
  classic: async () => ({ draw: (html) => html }),
  pen: () => import('./pen.js'),
  collage: () => import('./collage.js'),
};
/* The colour of the browser around the page, in light and dark mode */
const THEMES = {
  classic: ['#f5b82e', '#12302f'],
  pen: ['#fdfdf8', '#18265c'],
  collage: ['#f5b82e', '#12302f'],
};
export const STYLES = Object.keys(LOADERS);

/* An unknown style or one that cannot be loaded becomes the classic one. */
export async function loadStyle(id) {
  try {
    return { id, title: (text) => text, ...(await LOADERS[id]()) };
  } catch {
    return loadStyle('classic');
  }
}

export function wear({ id }) {
  document.documentElement.dataset.style = id;
  document
    .querySelectorAll('meta[name=theme-color]')
    .forEach((meta, i) => (meta.content = THEMES[id][i]));
}
