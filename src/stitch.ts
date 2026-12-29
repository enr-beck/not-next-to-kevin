/* The style "cross-stitch": everything is embroidered, like a picture in Gisela's living room. */
import '@fontsource/bree-serif/latin-400.css';
import './stitch.css';
import {
  hsl,
  line,
  redrawer,
  type Color,
  type Drawing,
  type Part,
  type Point,
  type Shape,
  type Stroked,
} from './redraw.ts';

/* The side of a stitch, in the units of the drawings */
const SIDE = 3;
/* Round things up to this size are a single knot, such as eyes, freckles and small lamps. */
const KNOT = 7;
/* Lines up to this width are sewn along the drawing. Wider ones consist of crosses. */
const THREAD = 2.6;

const key = (x: number, y: number) => `${x},${y}`;
const at = (v: number) => Math.round(v * SIDE * 100) / 100;

/* All stitches whose centre lies in the shape, as a set of 'column,row' */
function inside(parts: Part[]) {
  const cells = new Set<string>();
  const all = parts.flat();
  const ys = all.map((p) => p[1]);
  for (let row = Math.floor(Math.min(...ys) / SIDE); row * SIDE < Math.max(...ys); row++) {
    const y = (row + 0.5) * SIDE;
    const hits: number[] = [];
    for (const part of parts)
      part.forEach(([x1, y1], i) => {
        const [x2, y2] = part[(i + 1) % part.length]!;
        if (y1 <= y !== y2 <= y) hits.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      });
    hits.sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2)
      for (let x = Math.ceil(hits[i]! / SIDE - 0.5); (x + 0.5) * SIDE < hits[i + 1]!; x++)
        cells.add(key(x, row));
  }
  return cells;
}

/* All stitches whose centre is closer to the line than half its width */
function along(parts: Part[], width: number) {
  const cells = new Set<string>();
  const reach = width / 2;
  for (const part of parts)
    part.slice(1).forEach(([x2, y2], i) => {
      const [x1, y1] = part[i]!;
      const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) || 1;
      for (let n = 0; n <= steps; n++) {
        const [x, y] = [x1 + ((x2 - x1) * n) / steps, y1 + ((y2 - y1) * n) / steps];
        cells.add(key(Math.floor(x / SIDE), Math.floor(y / SIDE)));
        for (let row = Math.floor((y - reach) / SIDE); row * SIDE < y + reach; row++)
          for (let column = Math.floor((x - reach) / SIDE); column * SIDE < x + reach; column++)
            if (Math.hypot((column + 0.5) * SIDE - x, (row + 0.5) * SIDE - y) <= reach)
              cells.add(key(column, row));
      }
    });
  return cells;
}

/* Lines through neighbouring cells in one direction. from and to: where a line starts and ends
   within its first and last cell. */
function runs(cells: Set<string>, [dx, dy]: Point, from: Point, to: Point) {
  let d = '';
  for (const id of cells) {
    const [x, y] = id.split(',').map(Number) as Point;
    if (cells.has(key(x - dx, y - dy))) continue;
    let n = 0;
    while (cells.has(key(x + dx * (n + 1), y + dy * (n + 1)))) n++;
    d += `M${at(x + from[0])} ${at(y + from[1])}L${at(x + dx * n + to[0])} ${at(y + dy * n + to[1])}`;
  }
  return d;
}

const css = (parts: number[]) => `rgb(${parts.map(Math.round).join(' ')})`;
/* So dark that it would blend in with dark fabric */
const isDark = (color: Color) =>
  hsl(color).l < 0.26 || (hsl(color).l < 0.34 && hsl(color).s < 0.35);
/* White and light grey, but not skin */
const isPale = (color: Color) => hsl(color).l > 0.88 || (hsl(color).l > 0.7 && hsl(color).s < 0.25);
/* amount: -1 is black, 0 the colour itself and 1 white. Dark thread is a little lighter on
   dark fabric, but black hair must not turn grey. */
function shade(color: Color, amount: number) {
  const parts = [color.r, color.g, color.b];
  const mixed = (from: number[]) =>
    css(from.map((v) => v + ((amount < 0 ? 0 : 255) - v) * Math.abs(amount)));
  if (!isDark(color)) return mixed(parts);
  const lighter = [150, 150, 170].map((v, i) => parts[i]! * 0.86 + v * 0.14);
  return `light-dark(${mixed(parts)}, ${mixed(lighter)})`;
}

/* Every cross consists of a thread from the bottom left and a lighter one above it. */
function crosses(cells: Set<string>, color: Color) {
  const thread = (d: string, tint: string, width: number) =>
    `<path d="${d}" stroke="${tint}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
  const middle: Point = [0.5, 0.5];
  /* What shows between the threads */
  const between =
    runs(cells, [1, 0], middle, [0.501, 0.5]) + runs(cells, [0, 1], middle, [0.5, 0.501]);
  return (
    thread(between, shade(color, -0.36), SIDE * 0.8) +
    thread(runs(cells, [1, -1], [0.17, 0.83], [0.83, 0.17]), shade(color, -0.1), SIDE * 0.34) +
    thread(runs(cells, [1, 1], [0.17, 0.17], [0.83, 0.83]), shade(color, 0.1), SIDE * 0.34)
  );
}

/* A line around the stitches, for pale things on light fabric and dark ones on dark fabric. The others
   keep the ragged edge of the crosses. */
function edge(cells: Set<string>, color: Color) {
  const [top, bottom, left, right] = (
    [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ] as Point[]
  ).map(
    ([dx, dy]) =>
      new Set(
        [...cells].filter((id) => {
          const [x, y] = id.split(',').map(Number) as Point;
          return !cells.has(key(x + dx, y + dy));
        }),
      ),
  ) as [Set<string>, Set<string>, Set<string>, Set<string>];
  const d =
    runs(top, [1, 0], [0, 0], [1, 0]) +
    runs(bottom, [1, 0], [0, 1], [1, 1]) +
    runs(left, [0, 1], [0, 0], [0, 1]) +
    runs(right, [0, 1], [1, 0], [1, 1]);
  if (!isDark(color) && !isPale(color)) return '';
  const tint = isDark(color)
    ? 'light-dark(transparent, #6d7b87)'
    : 'light-dark(#8d7b66, transparent)';
  return `<path d="${d}" fill="none" stroke="${tint}" stroke-width=".9" stroke-linecap="round"/>`;
}

function knot(parts: Part[], size: number) {
  const all = parts.flat();
  const [x, y] = ([0, 1] as const).map((k) => {
    const values = all.map((p) => p[k]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  }) as Point;
  const shine = `<circle cx="${x - 0.6}" cy="${y - 0.7}" r=".6" fill="#fff" opacity=".6"/>`;
  return `<path d="${line(parts, true)}"/>${size > 4 ? shine : ''}`;
}

function filled({ parts, fill, size, width, height, round, face }: Shape): Drawing {
  if (fill === null) return { svg: '' };
  /* The colour comes from the style sheet, so the threads cannot have one of their own. */
  if (!fill) return { svg: `<path d="${line(parts, true)}"/>` };
  if (fill.a < 1) {
    /* Shine on glass is too small for a cross, and glasses must not hide the eyes. */
    if (face || size < 9) return { svg: '' };
    const dark = hsl(fill).l < 0.5;
    const cells = inside(parts);
    return {
      svg: `<path d="${runs(cells, [1, 0], [0, 0.5], [1, 0.5])}" stroke="${css([fill.r, fill.g, fill.b])}" stroke-width="${SIDE}" opacity="${dark ? 0.16 : 0.35}"/>`,
    };
  }
  const color = face ? css([fill.r, fill.g, fill.b]) : shade(fill, 0);
  if (round && size <= KNOT) return { fill: color, svg: knot(parts, size) };
  /* Narrow things are sewn as they are, otherwise strips would vanish and a moustache would fall apart. */
  const narrow = Math.min(width, height);
  if (narrow < SIDE * 1.2 || (narrow < SIDE * 2.2 && size < SIDE * 9))
    return { fill: color, svg: `<path d="${line(parts, true)}"/>` };
  const cells = inside(parts);
  if (cells.size < 3) return { fill: color, svg: `<path d="${line(parts, true)}"/>` };
  return { fill: color, svg: crosses(cells, fill) + (size > 5 ? edge(cells, fill) : '') };
}

function lined({ parts, stroke, strokeWidth, size, face }: Stroked) {
  if (strokeWidth > THREAD && !(strokeWidth < 5 && parts.flat().length < 4)) {
    const cells = along(parts, strokeWidth);
    return crosses(cells, stroke) + edge(cells, stroke);
  }
  const thread = (color: string, width: number) =>
    `<path d="${line(parts)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const width = Math.max(strokeWidth, 1.2);
  /* White thread on light fabric and black thread on dark fabric need another one below. */
  let below = '';
  if (size > 6 && !face) {
    if (isPale(stroke)) below = thread('light-dark(#9c8a72, transparent)', width + 1.2);
    else if (isDark(stroke)) below = thread('light-dark(transparent, #8c9ca6)', width + 1.2);
  }
  return below + thread(face ? css([stroke.r, stroke.g, stroke.b]) : shade(stroke, 0), width);
}

export const draw = redrawer((shape) => {
  const area = filled(shape);
  return shape.stroke ? { ...area, svg: area.svg + lined(shape) } : area;
});

/* --- The title --- */

/* All letters of both titles, seven stitches high, one number per row */
const LETTERS: Record<string, string[]> = {
  N: ['1...1', '11..1', '1.1.1', '1..11', '1...1', '1...1', '1...1'],
  K: ['1..1', '1.1.', '11..', '1...', '11..', '1.1.', '1..1'],
  T: ['11111', '..1..', '..1..', '..1..', '..1..', '..1..', '..1..'],
  b: ['1...', '1...', '111.', '1..1', '1..1', '1..1', '111.'],
  c: ['...', '...', '.11', '1..', '1..', '1..', '.11'],
  e: ['....', '....', '.11.', '1..1', '1111', '1...', '.111'],
  h: ['1...', '1...', '111.', '1..1', '1..1', '1..1', '1..1'],
  i: ['1', '.', '1', '1', '1', '1', '1'],
  n: ['....', '....', '111.', '1..1', '1..1', '1..1', '1..1'],
  o: ['....', '....', '.11.', '1..1', '1..1', '1..1', '.11.'],
  t: ['.1.', '.1.', '111', '.1.', '.1.', '.1.', '.11'],
  v: ['.....', '.....', '1...1', '1...1', '.1.1.', '.1.1.', '..1..'],
  x: ['...', '...', '1.1', '1.1', '.1.', '1.1', '1.1'],
};

/* One picture per word, so that the title can still wrap */
export function title(text: string) {
  if ([...text].some((c) => c !== ' ' && !LETTERS[c])) return text;
  const word = (letters: string) => {
    let x = 0;
    let d = '';
    for (const letter of letters) {
      LETTERS[letter]!.forEach((row, y) =>
        [...row].forEach((dot, i) => {
          if (dot === '1') d += `M${x + i + 0.18} ${y + 0.18}l.64 .64m0-.64l-.64 .64`;
        }),
      );
      x += LETTERS[letter]![0]!.length + 1;
    }
    return `<svg viewBox="0 0 ${x - 1} 7" style="--stitches: ${x - 1}"><path d="${d}"/></svg>`;
  };
  return `<span class="stitched" role="img" aria-label="${text}">${text.split(' ').map(word).join('')}</span>`;
}
