/* The style "clay": round, shiny figures like in a stop-motion film. Light and shade of each shape are
   drawn as lines along its edge. Filters would look softer, but are too slow for phones. */
import '@fontsource/fredoka/latin-500.css';
import '@fontsource/fredoka/latin-700.css';
import './clay.css';
import {
  hsl,
  line,
  redrawer,
  wobble,
  type Color,
  type Drawing,
  type Part,
  type Point,
  type Shape,
  type Stroked,
} from './redraw.ts';

export { letters as title } from './redraw.ts';

const NS = 'http://www.w3.org/2000/svg';
const DARK = '#2a1020';
/* From where the light comes */
const LIGHT = [-0.6, -0.8] as const;

/* The shading of balls and of flatter pieces, shared by all drawings on the page */
const shades = document.createElementNS(NS, 'svg');
shades.setAttribute('width', '0');
shades.setAttribute('height', '0');
shades.setAttribute('aria-hidden', 'true');
shades.style.position = 'absolute';
const stops = (list: [at: number, color: string, opacity: number][]) =>
  list
    .map(
      ([at, color, opacity]) =>
        `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`,
    )
    .join('');
shades.innerHTML = `
  <radialGradient id="clay-ball" cx=".36" cy=".3" r=".78">${stops([
    [0, '#fff', 0.32],
    [0.4, '#fff', 0],
    [0.62, DARK, 0.04],
    [1, DARK, 0.5],
  ])}</radialGradient>
  <linearGradient id="clay-slab" x1=".3" y1="0" x2=".5" y2="1">${stops([
    [0, '#fff', 0.24],
    [0.45, '#fff', 0],
    [1, DARK, 0.32],
  ])}</linearGradient>`;
document.body.append(shades);

/* Clay is never quite pure either. */
const css = ({ r, g, b }: Color) =>
  `rgb(${[r + (255 - r) * 0.05, g + (225 - g) * 0.05, b + (205 - b) * 0.05].map(Math.round).join(' ')})`;

/* The parts of the outline that face the light (side 1) or turn away from it (side -1), moved inwards */
function rim(parts: Part[], inset: number, side: number) {
  const runs: Part[] = [];
  for (const closed of parts) {
    const [first, last] = [closed[0]!, closed.at(-1)!];
    const points =
      Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.01 ? closed.slice(0, -1) : closed;
    if (points.length < 3) continue;
    const next = (i: number) => points[(i + 1) % points.length]!;
    const area = points.reduce((sum, [x, y], i) => sum + x * next(i)[1] - next(i)[0] * y, 0);
    const turn = area < 0 ? -1 : 1;
    /* The direction that points out of the shape, for each edge */
    const normals = points.map(([x, y], i): Point => {
      const [dx, dy] = [next(i)[0] - x, next(i)[1] - y];
      const length = Math.hypot(dx, dy) || 1;
      return [(dy / length) * turn, (-dx / length) * turn];
    });
    const inner = points.map(([x, y], i): Point => {
      const [a, b] = [normals.at(i - 1)!, normals[i]!];
      const [nx, ny] = [a[0] + b[0], a[1] + b[1]];
      const length = Math.hypot(nx, ny) || 1;
      return [x - (nx / length) * inset, y - (ny / length) * inset];
    });
    const lit = normals.map(([x, y]) => (x * LIGHT[0] + y * LIGHT[1]) * side > 0.45);
    /* Start behind an edge that is not part of it, so that no run is cut in two. */
    const start = lit.indexOf(false) + 1;
    let run: Part | null = null;
    for (let n = 0; n < points.length; n++) {
      const i = (start + n) % points.length;
      if (!lit[i]) run = null;
      else if (run) run.push(inner[(i + 1) % points.length]!);
      else runs.push((run = [inner[i]!, inner[(i + 1) % points.length]!]));
    }
  }
  return line(runs);
}

/* Whether a point lies in the shape */
const contains = (parts: Part[], x: number, y: number) =>
  parts.reduce(
    (inside, part) =>
      part.reduce((within, [x1, y1], i) => {
        const [x2, y2] = part[(i + 1) % part.length]!;
        const crosses = y1 <= y !== y2 <= y && x < x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
        return crosses ? !within : within;
      }, inside),
    false,
  );

/* Arches around one point, as far as they lie on the shape */
function fingerprint({ parts, width, height }: Shape) {
  const all = parts.flat();
  const x = Math.min(...all.map((p) => p[0])) + width * (0.5 + wobble(0.2));
  const y = Math.min(...all.map((p) => p[1])) + height * (0.62 + wobble(0.15));
  const lean = wobble(0.7);
  const runs: Part[] = [];
  for (let ring = 1; ring < 7; ring++) {
    let run: Part | null = null;
    for (let step = 0; step <= 14; step++) {
      const angle = lean + Math.PI * (1.08 + (0.84 * step) / 14);
      const point: Point = [x + Math.cos(angle) * ring * 0.95, y + Math.sin(angle) * ring * 1.3];
      if (!contains(parts, ...point)) run = null;
      else if (run) run.push(point);
      else runs.push((run = [point]));
    }
  }
  const d = line(runs.filter((run) => run.length > 2));
  const print = (color: string, opacity: number, move: number) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width=".35" opacity="${opacity}" transform="translate(${move} ${move})"/>`;
  return d && print(DARK, 0.2, 0) + print('#fff', 0.22, 0.35);
}

function filled(shape: Shape): Drawing {
  const { parts, fill, size, width, height, round, face } = shape;
  const d = line(parts, true);
  const narrow = Math.min(width, height);
  if (fill && fill.a < 0.6) {
    /* The clay brings its own shadows, only the shine on glass stays. */
    const shine = hsl(fill).l > 0.5 && size > 5;
    return { svg: shine ? `<path d="${d}" fill="#fff" opacity=".3"/>` : '' };
  }
  const color = fill && css(fill);
  if (size < 4 || (face && !round && size < 12)) return { fill: color, svg: `<path d="${d}"/>` };
  if (face && round) {
    /* Eyes are shiny beads. */
    const [x, y] = ([0, 1] as const).map((k) => Math.min(...parts[0]!.map((p) => p[k]))) as Point;
    const bead = `<circle cx="${x + size * 0.36}" cy="${y + size * 0.34}" r="${size * 0.17}" fill="#fff"/>`;
    return { fill: color, svg: `<path d="${d}"/>${bead}` };
  }
  /* The colour comes from the style sheet, such as that of lit windows. */
  if (!fill) return { svg: `<path d="${d}"/>` };

  const inset = Math.min(2.4, Math.max(0.45, narrow * 0.13));
  /* Soft corners: the shape is a little larger than the drawing. */
  const puff = Math.min(1.6, 0.4 + narrow * 0.05);
  const edge = (side: number, stroke: string, opacity: number, wide: number) => {
    const run = rim(parts, inset * (side > 0 ? 1.15 : 0.55), side);
    return `<path d="${run}" fill="none" stroke="${stroke}" stroke-width="${(inset * wide).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
  };
  const isBall = narrow > 6 && narrow > size * 0.55;
  const shadow = Math.min(1.8, 0.5 + narrow * 0.06);
  const pale = hsl(fill).l > 0.8;
  return {
    fill: color,
    svg:
      `<path d="${d}" fill="${DARK}" stroke="${DARK}" stroke-width="${puff.toFixed(2)}" stroke-linejoin="round" opacity=".26" transform="translate(${(shadow * 0.6).toFixed(2)} ${shadow.toFixed(2)})"/>` +
      /* Without a colour of its own the edge would not follow the lamp when it changes. */
      `<path d="${d}"${round ? '' : ` stroke="${color}" stroke-width="${puff.toFixed(2)}" stroke-linejoin="round"`}/>` +
      `<path d="${d}" fill="url(#clay-${isBall ? 'ball' : 'slab'})"/>` +
      (size > 6 ? edge(-1, DARK, pale ? 0.16 : 0.2, 1.3) : '') +
      (size > 6 ? edge(1, '#fff', pale ? 0.75 : 0.4, 0.6) : '') +
      (narrow > 15 ? fingerprint(shape) : ''),
  };
}

/* Lines are rolled between the hands. */
function lined({ parts, stroke, strokeWidth, round, face }: Stroked) {
  const d = line(parts, round);
  const width = Math.max(1.1, strokeWidth);
  const roll = (color: string, wide: number, move = 0, opacity = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${(width * wide).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"${move ? ` transform="translate(${(-move * width).toFixed(2)} ${(-move * width).toFixed(2)})"` : ''}/>`;
  const color = css(stroke);
  if (face || width < 1.4) return roll(color, 1);
  return roll(color, 1.15) + roll(DARK, 0.5, -0.24, 0.25) + roll('#fff', 0.24, 0.22, 0.5);
}

export const draw = redrawer((shape) => {
  const area: Drawing = shape.fill === null ? { svg: '' } : filled(shape);
  return shape.stroke ? { ...area, svg: area.svg + lined(shape) } : area;
});
