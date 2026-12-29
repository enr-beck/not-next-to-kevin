/* The style "stationery": ballpoint pen and highlighters on squared paper. */
import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/patrick-hand/latin-400.css';
import './pen.css';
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

const INK = '#1c2f86';
const DARK_INK = '#16235f';
const PAPER = '#fefefb';
/* All highlighters in the drawer, by hue */
const MARKERS: [hue: number, color: string][] = [
  [0, '#ff5a62'],
  [24, '#ff9a3c'],
  [48, '#ffe32e'],
  [78, '#bcd24a'],
  [110, '#86dd4e'],
  [160, '#4fd6b0'],
  [190, '#4fcdf0'],
  [215, '#5c9dfb'],
  [285, '#bd86f2'],
  [335, '#ff7fb2'],
  [360, '#ff5a62'],
];

/* Which pen comes closest to a colour? Skin, hair and wood get crayons. */
function penFor(color: Color) {
  const { h, s, l } = hsl(color);
  if (l > 0.9 || (s < 0.16 && l > 0.72)) return { kind: 'paper', color: PAPER };
  if (l < 0.24 || (s < 0.2 && l < 0.36)) return { kind: 'ink', color: INK };
  if (s < 0.2) return { kind: 'crayon', color: '#aab2c4' };
  const red = s > 0.6 && s < 0.75 && h < 24 && l < 0.6;
  if (h > 12 && h < 42 && s < 0.92 && !red) {
    const brown = l > 0.72 ? '#fbd3b0' : l > 0.6 ? '#e9b07d' : l > 0.45 ? '#c98a52' : '#96603a';
    return { kind: 'crayon', color: brown };
  }
  const distance = ([hue]: [number, string]) => Math.abs(hue - h);
  const [, marker] = MARKERS.reduce((a, b) => (distance(b) < distance(a) ? b : a));
  return { kind: 'marker', color: marker };
}

/* A line by hand: it sways a little, and long straight ones do not stay straight. */
function sway(parts: Part[], size: number) {
  const [a, b] = [wobble(3), wobble(3)];
  const move = ([x, y]: Point): Point => [
    x + size * Math.sin(y * 0.33 + a),
    y + size * Math.sin(x * 0.33 + b),
  ];
  return parts.map((part) =>
    part.flatMap((p, i) => {
      if (!i) return [move(p)];
      const from = part[i - 1]!;
      const steps = Math.ceil(Math.hypot(p[0] - from[0], p[1] - from[1]) / 6);
      return Array.from({ length: steps }, (_, n) =>
        move(([0, 1] as const).map((k) => from[k] + ((p[k] - from[k]) * (n + 1)) / steps) as Point),
      );
    }),
  );
}

/* Hatching: parallel strokes across the shape, cut off where it ends. */
function hatch(parts: Part[], gap: number, degrees: number) {
  const [sin, cos] = [Math.sin, Math.cos].map((f) => f((degrees * Math.PI) / 180)) as Point;
  const turned = parts.map((part) =>
    part.map(([x, y]): Point => [x * cos + y * sin, y * cos - x * sin]),
  );
  const ys = turned.flat().map((p) => p[1]);
  const strokes: Part[] = [];
  for (let y = Math.min(...ys) + gap / 2; y < Math.max(...ys); y += gap) {
    const hits: number[] = [];
    for (const part of turned)
      part.forEach(([x1, y1], i) => {
        const [x2, y2] = part[(i + 1) % part.length]!;
        if (y1 <= y !== y2 <= y) hits.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      });
    hits.sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2) {
      const ends = [hits[i]!, hits[i + 1]!].map((x): Point => [x, y + wobble(gap / 6)]);
      strokes.push(ends.map(([x, v]): Point => [x * cos - v * sin, x * sin + v * cos]));
    }
  }
  return line(strokes);
}

const stroke = (d: string, color: string, width: number, more = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" vector-effect="non-scaling-stroke" stroke-linejoin="round" ${more}/>`;
const inked = (d: string, width: number, color = INK) =>
  stroke(d, color, width, 'stroke-linecap="round"');

function filled({ parts, fill, size, width, height, face }: Shape): Drawing {
  const small = size < 13;
  const tiny = size < 6;
  const flat = line(parts, true);
  /* Shadows are only hatched, and highlights are left out: there is paper. */
  if (fill && fill.a < 0.5)
    return hsl(fill).l < 0.5 && !small
      ? { svg: stroke(hatch(parts, 4, -50), INK, 0.8, 'opacity=".55"') }
      : { svg: '' };
  const outlines = () => {
    /* Freckles have no edge. */
    if (tiny && face) return '';
    if (tiny) return inked(flat, 0.7);
    const sketch = (sway_: number) => line(sway(parts, sway_), true);
    return small ? inked(sketch(0.12), 0.9) : inked(sketch(0.35), 1.2) + inked(sketch(0.35), 0.8);
  };
  /* The colour comes from the style sheet, such as that of lit windows. */
  if (!fill) return { svg: `<path d="${flat}"/>${outlines()}` };
  const { kind, color } = penFor(fill);
  if (kind === 'paper') return { fill: color, svg: `<path d="${flat}"/>${outlines()}` };
  const paper = `<path d="${flat}" fill="${PAPER}"/>`;
  if (kind === 'ink') {
    if (small) return { fill: color, svg: `<path d="${flat}"/>` };
    const scribble =
      stroke(hatch(parts, 2.4, -42), DARK_INK, 1.2, 'opacity=".85"') +
      stroke(hatch(parts, 4, 25), DARK_INK, 1, 'opacity=".7"');
    const svg = `${paper}<path d="${flat}" opacity=".62"/>${scribble}${outlines()}`;
    return { fill: color, svg };
  }
  if (small) return { fill: color, svg: `${paper}<path d="${flat}" opacity=".9"/>${outlines()}` };
  const crayon = kind === 'crayon';
  const angle = crayon && width > height * 3 ? -4 : -38;
  const strokes = stroke(
    hatch(parts, crayon ? 5 : 6, angle),
    color,
    crayon ? 2.4 : 3.6,
    'opacity=".5"',
  );
  /* Nobody stays exactly inside the lines. */
  const svg = `${paper}<g transform="translate(.8 .5)"><path d="${flat}" opacity=".62"/>${strokes}</g>${outlines()}`;
  return { fill: color, svg };
}

function lined({ parts, stroke: color, strokeWidth, size }: Stroked) {
  const { kind, color: pen } = penFor(color);
  const d = line(sway(parts, size < 13 ? 0.1 : 0.3));
  const width = Math.max(0.9, strokeWidth);
  if (kind === 'ink') return inked(d, Math.min(width, 2.4));
  if (kind === 'paper')
    return width > 2.5 ? inked(d, width + 1.6) + inked(d, width - 0.4, PAPER) : inked(d, 1.2);
  return inked(d, width, pen) + (width > 3 ? inked(d, 0.8) : '');
}

export const draw = redrawer((shape) => {
  const area: Drawing = shape.fill === null ? { svg: '' } : filled(shape);
  return shape.stroke ? { ...area, svg: area.svg + lined(shape) } : area;
});
