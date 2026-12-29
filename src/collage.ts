/* The style "paper collage": everything is cut out of coloured paper. The grain of the paper is in
   collage.css, as one picture for the whole room. A filter on each scrap would be too slow for phones. */
import '@fontsource/londrina-solid/latin-400.css';
import './collage.css';
import {
  hsl,
  line,
  redrawer,
  simplify,
  wobble,
  type Color,
  type Drawing,
  type Part,
  type Point,
  type Shape,
  type Stroked,
} from './redraw.ts';

/* Coloured paper is never quite pure, and no two sheets are the same. */
function sheet({ r, g, b }: Color) {
  const shade = wobble(5);
  const mix = (v: number, warm: number) =>
    Math.round(Math.max(0, Math.min(255, v * 0.93 + warm * 0.07 + shade)));
  return `rgb(${mix(r, 235)} ${mix(g, 215)} ${mix(b, 185)})`;
}

/* Scissors cut a curve in short straight snips. */
const snip = (parts: Part[], size: number) => {
  const precision = size > 40 ? 0.42 : size > 12 ? 0.24 : 0.12;
  const slip = size > 25 ? 0.14 : 0.04;
  return parts.map((part) =>
    simplify(part, precision).map(([x, y]): Point => [x + wobble(slip), y + wobble(slip)]),
  );
};

/* Lines become strips of paper. */
function strip(part: Part, width: number): Part {
  const [left, right]: [Part, Part] = [[], []];
  part.forEach(([x, y], i) => {
    const [a, b] = [part[Math.max(0, i - 1)]!, part[Math.min(part.length - 1, i + 1)]!];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const dx = (((b[0] - a[0]) / length) * width) / 2;
    const dy = (((b[1] - a[1]) / length) * width) / 2;
    left.push([x - dy, y + dx]);
    right.unshift([x + dy, y - dx]);
  });
  return [...left, ...right];
}

/* A scrap with its shadow below and a light edge at the top left */
function scrap(d: string, size: number) {
  if (size < 4.5) return `<path d="${d}"/>`;
  const [near, far, edge] = size > 17 ? ([1, 2, 0.45] as const) : ([0.5, 1, 0.3] as const);
  const copy = (move: number, color: string, opacity: number) =>
    `<path d="${d}" transform="translate(${move} ${move * 1.2})" fill="${color}" opacity="${opacity}"/>`;
  return `${copy(far, '#1a0f08', 0.16)}${copy(near, '#1a0f08', 0.26)}${copy(-edge, '#fff', 0.4)}<path d="${d}"/>`;
}

function filled({ parts, fill, size }: Shape): Drawing {
  const d = line(snip(parts, size), true);
  if (!fill) return { svg: `<path d="${d}"/>` };
  if (fill.a >= 0.6) return { fill: sheet(fill), svg: scrap(d, size) };
  if (size < 9) return { svg: '' };
  const light = hsl(fill).l > 0.5;
  return {
    svg: `<path d="${d}" fill="${light ? '#fff' : '#1a0f08'}" opacity="${light ? 0.3 : 0.15}"/>`,
  };
}

function lined({ parts, stroke, strokeWidth, size, round, face }: Stroked) {
  const color = sheet(stroke);
  /* A ring stays a line, a strip of paper would show where it starts. */
  if (round)
    return `<path d="${line(parts, true)}" fill="none" stroke="${color}" stroke-width="${strokeWidth}"/>`;
  const d = line(
    parts.map((part) => strip(part, Math.max(strokeWidth, 1))),
    true,
  );
  return `<g fill="${color}">${scrap(d, face ? 0 : size)}</g>`;
}

export const draw = redrawer((shape) => {
  const area: Drawing = shape.fill === null ? { svg: '' } : filled(shape);
  return shape.stroke ? { ...area, svg: area.svg + lined(shape) } : area;
});

/* One scrap per letter */
export { letters as title } from './redraw.ts';
