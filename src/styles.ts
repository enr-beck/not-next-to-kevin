/* The art styles to choose from. A style draws the SVG text of the drawings again and brings its own
   style sheet, which only applies below :root[data-style='…']. The default one is part of the page, and
   src/index.html already wears it, so that nothing else flashes up. The others are
   loaded when needed. */
import * as pen from './pen.ts';
import type { Person, Room } from './rules.ts';

export type StyleId =
  'pen' | 'classic' | 'collage' | 'spreadsheet' | 'fax' | 'stitch' | 'seventies' | 'clay';
/* What a style can put around the plan.
   cell: where the selected person sits, if there is one, formula: the text for the bar of the
   spreadsheet, nowhere: what stands there for a missing desk, fax: the texts of the line on top */
export interface Surroundings {
  selected: Person | null;
  cell: number | undefined;
  formula: string;
  nowhere: string;
  fax: string[];
}
export interface Style {
  id: StyleId;
  title: (text: string) => string;
  edges: (room: Room, surroundings: Surroundings) => string;
  draw: (html: string) => string;
}

export const DEFAULT = 'pen';
const LOADERS: Record<StyleId, () => Promise<Partial<Style> & Pick<Style, 'draw'>>> = {
  pen: async () => pen,
  classic: async () => ({ draw: (html) => html }),
  collage: () => import('./collage.ts'),
  spreadsheet: () => import('./spreadsheet.ts'),
  fax: () => import('./fax.ts'),
  stitch: () => import('./stitch.ts'),
  seventies: () => import('./seventies.ts'),
  clay: () => import('./clay.ts'),
};
/* The colour of the browser around the page, in light and dark mode */
const COLORS: Record<StyleId, [light: string, dark: string]> = {
  pen: ['#fdfdf8', '#18265c'],
  classic: ['#f5b82e', '#12302f'],
  collage: ['#f5b82e', '#12302f'],
  spreadsheet: ['#17703f', '#10402a'],
  fax: ['#efede6', '#141417'],
  stitch: ['#d9e2d0', '#20292a'],
  seventies: ['#f7e8c9', '#2a170f'],
  clay: ['#f5a79d', '#3a2430'],
};
export const STYLES = Object.keys(LOADERS) as StyleId[];
/* auto: as the device or the browser wants it */
export const THEMES = ['auto', 'light', 'dark'] as const;

/* An unknown style or one that cannot be loaded becomes the default. */
export async function loadStyle(wanted: unknown): Promise<Style> {
  try {
    /* An unknown one has no loader, so this ends below. */
    const id = wanted as StyleId;
    return { id, title: (text) => text, edges: () => '', ...(await LOADERS[id]()) };
  } catch {
    return loadStyle(DEFAULT);
  }
}

/* Separate from the style, so that the page is dark at once while a style is still loading. */
export function setTheme(theme: unknown) {
  const { dataset } = document.documentElement;
  if (theme === 'light' || theme === 'dark') dataset.theme = theme;
  else delete dataset.theme;
}

export function wear({ id }: Pick<Style, 'id'>) {
  const { dataset } = document.documentElement;
  dataset.style = id;
  const [light, dark] = COLORS[id];
  const themed: Record<string, [string, string]> = { light: [light, light], dark: [dark, dark] };
  const colors = themed[dataset.theme ?? 'auto'] ?? [light, dark];
  document
    .querySelectorAll<HTMLMetaElement>('meta[name=theme-color]')
    .forEach((meta, i) => (meta.content = colors[i]!));
}
