/* Draws finished SVG text again in another style. The styles in pen.ts and collage.ts only say what
   becomes of a single shape. Classes stay on the new shapes, because src/motion.css needs them. */

export type Point = [x: number, y: number];
/* The points of one part of an outline */
export type Part = Point[];
/* r, g and b: 0 to 255, a: 0 to 1 */
export interface Color {
  r: number;
  g: number;
  b: number;
  a: number;
}
interface Outline {
  parts: Part[];
  width: number;
  height: number;
  /* The larger one of both */
  size: number;
  /* It is a circle. */
  round: boolean;
  /* It belongs to eyes, mouth and what lies on them. */
  face: boolean;
  /* See `parse` for null and undefined */
  fill: Color | null | undefined;
  strokeWidth: number;
}
/* A shape with a line */
export type Stroked = Outline & { stroke: Color };
export type Shape = Stroked | (Outline & { stroke: null | undefined });
export interface Drawing {
  fill?: string | false | null;
  svg: string;
}

const NS = 'http://www.w3.org/2000/svg';
const SHAPES = 'path, circle, ellipse, rect';
/* Points closer than this to a straight line are left out. */
const PRECISION = 0.12;
const KEEP = 300;

let state = 1;
/* Between -size and size, and the same for every drawing: a new move must not make it jitter. */
export const wobble = (size: number) => {
  state = (state * 16807) % 2147483647;
  return (state / 2147483647 - 0.5) * 2 * size;
};

/* '#abc' or '#aabbcc', both also with transparency, as numbers. null: no colour,
   undefined: the colour comes from the style sheet. */
function parse(color: string | null | undefined): Color | null | undefined {
  if (!color) return undefined;
  if (color === 'none') return null;
  const hex = color.slice(1);
  const parts = hex.length < 6 ? [...hex].map((c) => c + c) : hex.match(/../g)!;
  const [r, g, b, a = 255] = parts.map((part) => parseInt(part, 16)) as [
    number,
    number,
    number,
    number?,
  ];
  return { r, g, b, a: a / 255 };
}

/* h: 0 to 360, s and l: 0 to 1 */
export function hsl({ r, g, b }: Omit<Color, 'a'>) {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z);
  const min = Math.min(x, y, z);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const h = max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return { h: h * 60, s: d / (1 - Math.abs(2 * l - 1)), l };
}

const inherited = (el: Element, name: string) => el.closest(`[${name}]`)?.getAttribute(name);
const numbers = (el: Element, names: string[]) =>
  names.map((name) => +(el.getAttribute(name) ?? 0)) as [number, number, number, number, number];

function pathOf(el: Element) {
  if (el.tagName === 'path') return el.getAttribute('d')!;
  if (el.tagName === 'rect') {
    const [x, y, w, h, r] = numbers(el, ['x', 'y', 'width', 'height', 'rx']);
    const corner = (dx: number, dy: number) => (r ? `a${r} ${r} 0 0 1 ${dx * r} ${dy * r}` : '');
    return `M${x + r} ${y}h${w - 2 * r}${corner(1, 1)}v${h - 2 * r}${corner(-1, 1)}h${2 * r - w}${corner(-1, -1)}v${2 * r - h}${corner(1, -1)}z`;
  }
  const [cx, cy, r, rx, ry] = numbers(el, ['cx', 'cy', 'r', 'rx', 'ry']);
  const [a, b] = [rx || r, ry || r];
  return `M${cx - a} ${cy}a${a} ${b} 0 0 1 ${2 * a} 0a${a} ${b} 0 0 1 ${-2 * a} 0z`;
}

/* Leaves out all points that hardly change the line (Douglas and Peucker). */
export function simplify(points: Part, precision: number): Part {
  const [a, b] = [points[0]!, points.at(-1)!];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0;
  let at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!;
    const distance = length
      ? Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length
      : Math.hypot(x - a[0], y - a[1]);
    if (distance > far) [far, at] = [distance, i];
  }
  if (far <= precision) return points.length > 1 ? [a, b] : [a];
  return [
    ...simplify(points.slice(0, at + 1), precision).slice(0, -1),
    ...simplify(points.slice(at), precision),
  ];
}

const COUNTS: Record<string, number> = {
  m: 2,
  l: 2,
  h: 1,
  v: 1,
  c: 6,
  s: 4,
  q: 4,
  t: 2,
  a: 7,
  z: 0,
};
/* How many short lines make up a curve */
const BENDS = 12;

const steps = (n: number, point: (t: number) => Point) =>
  Array.from({ length: n }, (_, i) => point((i + 1) / n));

/* The points of an arc, by the formulas in the SVG specification (F.6.5) */
type Arc = [rx: number, ry: number, turn: number, large: number, sweep: number, ...to: Point];
function arc([x1, y1]: Point, [rx, ry, turn, large, sweep, x2, y2]: Arc) {
  const [sin, cos] = [Math.sin, Math.cos].map((f) => f((turn * Math.PI) / 180)) as Point;
  const [dx, dy] = [(x1 - x2) / 2, (y1 - y2) / 2];
  const [x, y] = [cos * dx + sin * dy, cos * dy - sin * dx];
  const grow = Math.max(1, Math.hypot(x / rx, y / ry));
  const [a, b] = [rx * grow, ry * grow];
  const rest = (a * b) ** 2 / ((a * y) ** 2 + (b * x) ** 2) - 1;
  const k = Math.sqrt(Math.max(0, rest)) * (large === sweep ? -1 : 1);
  const [mx, my] = [(k * a * y) / b, (-k * b * x) / a];
  const from = Math.atan2((y - my) / b, (x - mx) / a);
  let angle = Math.atan2((-y - my) / b, (-x - mx) / a) - from;
  if (sweep && angle < 0) angle += 2 * Math.PI;
  if (!sweep && angle > 0) angle -= 2 * Math.PI;
  return steps(Math.max(3, Math.ceil(Math.abs(angle) * 5)), (t) => {
    const [p, q] = [a * Math.cos(from + angle * t) + mx, b * Math.sin(from + angle * t) + my];
    return [cos * p - sin * q + (x1 + x2) / 2, sin * p + cos * q + (y1 + y2) / 2];
  });
}

/* The outline as lists of points, one list per part of the path. The browser could measure this too,
   but takes seconds for a whole office on a slow phone. */
function outline(d: string) {
  const parts: Part[] = [];
  let at: Point = [0, 0];
  let control: { of: 'c' | 'q'; at: Point } | null = null;
  /* s and t go on smoothly after a curve of their own kind. */
  const mirror = (kind: 'c' | 'q', [x, y]: Point): Point =>
    control?.of === kind ? [2 * x - control.at[0], 2 * y - control.at[1]] : [x, y];
  for (const [, letter, rest] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const command = letter!.toLowerCase();
    const count = COUNTS[command]!;
    const relative = letter === command;
    if (command === 'z') {
      at = parts.at(-1)![0]!;
      parts.at(-1)!.push(at);
      continue;
    }
    const values = readNumbers(rest!, command === 'a');
    for (let i = 0; i < values.length; i += count) {
      let v = values.slice(i, i + count);
      const [x, y] = at;
      if (command === 'h') v = [v[0]! + (relative ? x : 0), y];
      else if (command === 'v') v = [x, v[0]! + (relative ? y : 0)];
      else if (relative)
        v =
          command === 'a'
            ? [...v.slice(0, 5), v[5]! + x, v[6]! + y]
            : v.map((n, k) => n + (k % 2 ? y : x));
      if (command === 'm' && !i) parts.push([v as Point]);
      else if (command === 'a') parts.at(-1)!.push(...arc(at, v as Arc));
      else if (command === 'c' || command === 's') {
        const [bx, by, cx, cy, ex, ey] = (command === 'c' ? v : [...mirror('c', at), ...v]) as [
          ...Point,
          ...Point,
          ...Point,
        ];
        const curve = (t: number) => (a: number, b: number, c: number, e: number) =>
          (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * e;
        parts
          .at(-1)!
          .push(...steps(BENDS, (t) => [curve(t)(x, bx, cx, ex), curve(t)(y, by, cy, ey)]));
        control = { of: 'c', at: [cx, cy] };
      } else if (command === 'q' || command === 't') {
        const [bx, by, ex, ey] = (command === 'q' ? v : [...mirror('q', at), ...v]) as [
          ...Point,
          ...Point,
        ];
        const curve = (t: number) => (a: number, b: number, e: number) =>
          (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * e;
        parts.at(-1)!.push(...steps(BENDS, (t) => [curve(t)(x, bx, ex), curve(t)(y, by, ey)]));
        control = { of: 'q', at: [bx, by] };
      } else parts.at(-1)!.push(v as Point);
      if (!'csqt'.includes(command)) control = null;
      at = v.slice(-2) as Point;
    }
  }
  return parts.filter((part) => part.length > 1).map((part) => simplify(part, PRECISION));
}

/* The two flags of an arc may stand directly before the next number, such as 0 012-3. */
function readNumbers(text: string, isArc: boolean) {
  const values: number[] = [];
  const number = /[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/iy;
  const gap = /[\s,]*/y;
  let i = 0;
  const skip = () => {
    gap.lastIndex = i;
    i += gap.exec(text)![0].length;
  };
  for (skip(); i < text.length; skip()) {
    const flag = isArc && [3, 4].includes(values.length % 7);
    number.lastIndex = i;
    const found = flag ? text[i] : number.exec(text)?.[0];
    if (!found) throw new Error(`redraw.ts cannot read the number in ${text}`);
    values.push(+found);
    i += found.length;
  }
  return values;
}

const round = (v: number) => Math.round(v * 100) / 100;
export const line = (parts: Part[], closed = false) =>
  parts
    .map((part) => `M${part.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}`)
    .map((d) => d + (closed ? 'z' : ''))
    .join('');

function shapeOf(el: Element): Shape {
  const parts = outline(pathOf(el));
  const all = parts.flat();
  const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])];
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  return {
    parts,
    width,
    height,
    size: Math.max(width, height),
    round: el.tagName === 'circle',
    face: !!el.closest('.look'),
    fill: parse(inherited(el, 'fill')),
    stroke: parse(inherited(el, 'stroke') ?? 'none'),
    strokeWidth: +(inherited(el, 'stroke-width') ?? 1),
  };
}

/* shape: gets one shape and returns { fill, svg }. `fill` is the main colour. It sits on the group, so
   that an animation can change it. */
export function redrawer(shape: (shape: Shape) => Drawing) {
  const done = new Map<string, string>();
  return (html: string) => {
    const known = done.get(html);
    if (known !== undefined) return known;
    state = 1;
    const box = document.createElement('div');
    box.innerHTML = html;
    for (const el of box.querySelectorAll(SHAPES)) {
      const { fill, svg } = shape(shapeOf(el));
      const group = document.createElementNS(NS, 'g');
      for (const name of ['class', 'opacity', 'transform'])
        if (el.hasAttribute(name)) group.setAttribute(name, el.getAttribute(name)!);
      if (fill) group.setAttribute('fill', fill);
      group.setAttribute('stroke', 'none');
      group.innerHTML = svg;
      el.replaceWith(group);
    }
    /* The view out of the windows changes all day long. */
    if (done.size >= KEEP) done.clear();
    done.set(html, box.innerHTML);
    return box.innerHTML;
  };
}

/* A title of single letters, for styles in which each looks different. The whole words stay words when
   they are read aloud. */
export const letters = (text: string) =>
  text
    .split(' ')
    .map(
      (word) => `<span aria-hidden="true">${[...word].map((c) => `<i>${c}</i>`).join('')}</span>`,
    )
    .join(' ');
