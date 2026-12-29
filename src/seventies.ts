/* The style "seventies": printed with a few inks and a coarse screen, and nothing lines up exactly. */
import '@fontsource/caprasimo/latin-400.css';
import './seventies.css';
import {
  hsl,
  line,
  redrawer,
  type Color,
  type Drawing,
  type Part,
  type Shape,
  type Stroked,
} from './redraw.ts';

type Rgb = Omit<Color, 'a'>;
interface Ink {
  ink: string;
  from: Rgb[];
}

const OUTLINE = '#3b1d10';
/* Around things that are dark themselves, otherwise they would get lost on a dark carpet. */
const RIM = '#a8714a';
const PAPER = '#fdf0d3';
const WOOD = '#c98240';
/* The inks, each with the colours of the drawings it replaces */
const INKS: Ink[] = [
  [PAPER, '#ffffff', '#eef1f3', '#f3efe6', '#cfe9ea'],
  ['#ecd9ae', '#dfe3e6', '#e8dcc4', '#d9d5cf'],
  ['#bfa983', '#bcc4ca', '#9aa3ad', '#a9a29a'],
  ['#8d7558', '#8b8078', '#6d7986'],
  ['#4a2c1c', '#39424e', '#2b2328', '#2b2d42', '#1f2230', '#3e4a57'],
  ['#33190f', '#241815', '#2b211e', '#3a2430'],
  ['#fbd3a6', '#f6d3b6', '#f3c8a5', '#f7d9c3', '#f0cba0'],
  ['#efb482', '#e8b48a', '#efbd98', '#e2b08d', '#dfae8c'],
  ['#d18f58', '#dba877', '#c98e5e', '#dba377', '#cc9264'],
  ['#8a512f', '#8a5636', '#6f4228'],
  [WOOD, '#e0a45c', '#c98b47', '#d9ac70'],
  ['#9c5a28', '#b67a38', '#9b6230', '#8f5c27'],
  ['#6b3a1c', '#7a4a22', '#5b3420'],
  ['#e9b12c', '#ffd45c', '#e8b83e', '#ffc53a', '#ffe08a', '#d4e34a'],
  ['#d08c1c', '#dd9a14', '#c98a10', '#e3c077'],
  ['#ec7a1c', '#f08a52', '#f0a22e', '#e2703a', '#c8642b'],
  ['#cf4420', '#e8462f', '#d8483b', '#e56f8c'],
  ['#972c17', '#b9322a', '#8f231d', '#9c2f2f'],
  ['#f0a184', '#f59ab0', '#f08fa6'],
  ['#8f9c34', '#7d8f4e', '#6cb06a', '#58b565', '#7bbf4a'],
  ['#58692a', '#3f9a4d', '#2c7a3d', '#26736b'],
  ['#a9c9ae', '#a9dbe0', '#9fe0b0', '#8fd0e6'],
  ['#5a9d94', '#7cc4d8', '#6bb7c4', '#6cb0c8'],
  ['#28706e', '#2f6fae', '#4668a8', '#3f8fd0', '#5b8def', '#33507f'],
  ['#84405a', '#8d5aa3', '#b98acb'],
].map(([ink, ...from]) => ({ ink: ink!, from: from.map(rgb) }));

function rgb(hex: string): Rgb {
  const [r, g, b] = hex.match(/\w\w/g)!.map((v) => parseInt(v, 16)) as [number, number, number];
  return { r, g, b };
}

const distance = (a: Rgb, b: Rgb) => (a.r - b.r) ** 2 + 1.5 * (a.g - b.g) ** 2 + (a.b - b.b) ** 2;
const closest = (color: Rgb, { from }: Ink) => Math.min(...from.map((c) => distance(color, c)));
const inkFor = (color: Rgb) =>
  INKS.reduce((a, b) => (closest(color, b) < closest(color, a) ? b : a)).ink;

const isDark = (ink: string) => hsl(rgb(ink)).l < 0.24;

/* Between which x a horizontal line runs inside the shape: [from, to, from, to, …] */
function crossings(parts: Part[], y: number) {
  const hits: number[] = [];
  for (const part of parts)
    part.forEach(([x1, y1], i) => {
      const [x2, y2] = part[(i + 1) % part.length]!;
      if (y1 <= y !== y2 <= y) hits.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    });
  return hits.sort((a, b) => a - b);
}

const round = (v: number) => Math.round(v * 100) / 100;

/* The coarse screen: dots that grow towards the bottom right, away from the light. A dot is a line
   without length and with round ends, so one path is enough for all dots of a size. */
function screen({ parts, width, height }: Shape) {
  const all = parts.flat();
  const left = Math.min(...all.map((p) => p[0]));
  const top = Math.min(...all.map((p) => p[1]));
  const gap = 1.7;
  const sizes = [0.8, 1.3, 1.8, 2.3];
  const dots = sizes.map(() => '');
  for (let row = Math.ceil(top / gap); row * gap < top + height; row++) {
    const y = row * gap;
    const hits = crossings(parts, y);
    for (let i = 0; i + 1 < hits.length; i += 2)
      for (let n = Math.ceil(hits[i]! / gap); n * gap < hits[i + 1]!; n++) {
        if ((n + row) % 2) continue;
        const x = n * gap;
        const shade = (0.62 * (x - left)) / width + (0.38 * (y - top)) / height;
        const size = Math.min(sizes.length - 1, Math.floor((shade - 0.48) * 10));
        /* NaN if `size` is negative */
        const r = sizes[size]! / 2;
        if (size >= 0 && x - r > hits[i]! && x + r < hits[i + 1]!)
          dots[size] += `M${round(x)} ${round(y)}h.01`;
      }
  }
  return dots.map((d, i) => (d ? `<path d="${d}" stroke-width="${sizes[i]}"/>` : '')).join('');
}

/* Veneer: long grain that runs around a knot now and then */
function grain({ parts, height }: Shape) {
  const top = Math.min(...parts.flat().map((p) => p[1]));
  let d = '';
  for (let y = top + 1.8; y < top + height - 0.8; y += 2.2) {
    const hits = crossings(parts, y);
    for (let i = 0; i + 1 < hits.length; i += 2)
      for (let x = hits[i]! + 1 + ((y * 7) % 5); x + 6 < hits[i + 1]!; x += 17)
        d += `M${round(x)} ${round(y)}q3-1 6 0t${round(Math.min(7, hits[i + 1]! - x - 6))} 0`;
  }
  return `<path d="${d}" stroke-width=".7"/>`;
}

function filled(shape: Shape): Drawing {
  const { parts, fill, size, width, height, face } = shape;
  const d = line(parts, true);
  if (fill && fill.a < 0.6) {
    /* Shadows are only dots, and highlights are bare paper. */
    if (hsl(fill).l < 0.5)
      return size < 13
        ? { svg: '' }
        : {
            svg: `<g stroke="${OUTLINE}" opacity=".5" stroke-linecap="round">${screen(shape)}</g>`,
          };
    return { svg: `<path d="${d}" fill="${PAPER}" opacity="${face ? 0.35 : 0.5}"/>` };
  }
  const ink = fill && inkFor(fill);
  const edge = ink && isDark(ink) ? RIM : OUTLINE;
  const outline = (w: number) =>
    `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/>`;
  /* The colour comes from the style sheet, such as that of lit windows. */
  if (!ink) return { svg: `<path d="${d}"/>` };
  if (size < 5) return { fill: ink, svg: `<path d="${d}"/>` };
  if (size < 11 || Math.min(width, height) < 3)
    return { fill: ink, svg: `<path d="${d}"/>${face ? '' : outline(0.6)}` };
  const wood = ink === WOOD && width > height * 1.4;
  const pattern = wood ? grain(shape) : screen(shape);
  const dots = `<g stroke="${isDark(ink) ? RIM : OUTLINE}" stroke-linecap="round" fill="none" opacity="${wood ? 0.5 : 0.3}">${pattern}</g>`;
  /* The outline was printed last, a little beside the colour. */
  return {
    fill: ink,
    svg: `<path d="${d}" fill="${PAPER}"/><g transform="translate(.9 .7)"><path d="${d}"/>${dots}</g>${outline(1.3)}`,
  };
}

function lined({ parts, stroke, strokeWidth, round: ring, face }: Stroked) {
  const ink = inkFor(stroke);
  const d = line(parts, ring);
  const path = (color: string, width: number) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const width = Math.max(1, strokeWidth);
  /* Light and wide lines are strips with an outline. */
  return (
    (!face && width > 2.5 ? path(isDark(ink) ? RIM : OUTLINE, width + 1.4) : '') + path(ink, width)
  );
}

export const draw = redrawer((shape) => {
  const area: Drawing = shape.fill === null ? { svg: '' } : filled(shape);
  return shape.stroke ? { ...area, svg: area.svg + lined(shape) } : area;
});
