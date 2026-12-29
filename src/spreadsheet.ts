/* The style "spreadsheet": the office lies in a table, and everything is made of coloured cells. */
import './spreadsheet.css';
import { hsl, redrawer, type Color, type Part, type Shape } from './redraw.ts';
import type { Room } from './rules.ts';
import type { Surroundings } from './styles.ts';

type Cell = [column: number, row: number];

/* The side of a cell, in the units of the drawings. Eyes are two cells wide. */
const CELL = 2;
/* Only every second line is drawn, otherwise the figures would turn grey. */
const GRID = 2;

const key = (x: number, y: number) => `${x},${y}`;

/* All cells whose centre lies in the shape, as a list of [column, row] */
function inside(parts: Part[]): Cell[] {
  const cells: Cell[] = [];
  const ys = parts.flat().map((p) => p[1]);
  for (let row = Math.floor(Math.min(...ys) / CELL); row * CELL < Math.max(...ys); row++) {
    const y = (row + 0.5) * CELL;
    const hits: number[] = [];
    for (const part of parts)
      part.forEach(([x1, y1], i) => {
        const [x2, y2] = part[(i + 1) % part.length]!;
        if (y1 <= y !== y2 <= y) hits.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      });
    hits.sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2)
      for (let x = Math.ceil(hits[i]! / CELL - 0.5); (x + 0.5) * CELL < hits[i + 1]!; x++)
        cells.push([x, row]);
  }
  if (cells.length) return cells;
  /* Too small to reach a centre, but nothing gets lost. */
  const middle = ([0, 1] as const).map((k) => {
    const all = parts.flat().map((p) => p[k]);
    return Math.floor((Math.min(...all) + Math.max(...all)) / 2 / CELL);
  }) as Cell;
  return [middle];
}

/* The cells a line runs through. Thin lines are always one cell wide. */
function along(part: Part, width: number, face: boolean) {
  const cells: Cell[] = [];
  const reach = width > CELL * 1.5 ? width / 2 : 0;
  part.slice(1).forEach(([x2, y2], i) => {
    const [x1, y1] = part[i]!;
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (CELL / 4)) || 1;
    for (let n = 0; n <= steps; n++) {
      const x = x1 + ((x2 - x1) * n) / steps;
      const y = y1 + ((y2 - y1) * n) / steps;
      const from = (v: number) => Math.floor((v - reach) / CELL + (reach ? 0.5 : 0));
      const to = (v: number) => (reach ? Math.ceil((v + reach) / CELL - 0.5) : from(v) + 1);
      for (let row = from(y); row < to(y); row++)
        for (let column = from(x); column < to(x); column++) {
          const last = cells.at(-1);
          if (last?.[0] !== column || last?.[1] !== row) cells.push([column, row]);
        }
    }
  });
  /* Without the corners a slanted line does not look like stairs. A mouth needs them to be a smile. */
  if (reach || face) return cells;
  return cells.reduce<Cell[]>((kept, cell) => {
    const [a, b] = kept.slice(-2);
    if (a && b && Math.abs(a[0] - cell[0]) === 1 && Math.abs(a[1] - cell[1]) === 1) kept.pop();
    return [...kept, cell];
  }, []);
}

/* One rectangle for all cells next to each other in a row. They overlap a little, so that no gaps
   shine through. */
function area(cells: Cell[]) {
  const taken = new Set(cells.map(([x, y]) => key(x, y)));
  let d = '';
  let lines = '';
  for (const id of taken) {
    const [x, y] = id.split(',').map(Number) as Cell;
    if (x % GRID === 0 && taken.has(key(x - 1, y))) lines += `M${x * CELL} ${y * CELL}v${CELL}`;
    if (y % GRID === 0 && taken.has(key(x, y - 1))) lines += `M${x * CELL} ${y * CELL}h${CELL}`;
    if (taken.has(key(x - 1, y))) continue;
    let end = x + 1;
    while (taken.has(key(end, y))) end++;
    const width = (end - x) * CELL;
    d += `M${x * CELL} ${y * CELL}h${width}v${CELL + 0.1}h${-width}z`;
  }
  return { d, lines };
}

const css = (parts: number[]) => `rgb(${parts.map(Math.round).join(' ')})`;

/* Dark colours get a little lighter in a dark table. Black hair has to stay black, so the rest is up to
   the border in `paint`. Eyes and mouths lie on skin and stay as they are. */
function colorOf(color: Color, face: boolean) {
  const parts = [color.r, color.g, color.b];
  if (face || hsl(color).l > 0.34) return css(parts);
  const lighter = [168, 178, 196].map((v, i) => parts[i]! * 0.85 + v * 0.15);
  return `light-dark(${css(parts)}, ${css(lighter)})`;
}

function paint(cells: Cell[], color: Color | undefined, { size, face }: Shape) {
  const { d, lines } = area(cells);
  if (color && color.a < 1)
    return `<path d="${d}" fill="${css([color.r, color.g, color.b])}" opacity="${color.a.toFixed(2)}"/>`;
  /* White paper on a white table needs a border, and so does black hair on a dark one. */
  const { l } = hsl(color ?? { r: 128, g: 128, b: 128 });
  const edge = l > 0.8 ? '#7d8790' : l < 0.34 ? 'light-dark(transparent, #8a96a0)' : null;
  const border =
    edge && !face && size > 5 ? `<path d="${d}" stroke="${edge}" stroke-width="1.4"/>` : '';
  const grid =
    size > 12 && !face
      ? `<path d="${lines}" fill="none" stroke="#fff" stroke-width=".4" opacity="${l < 0.34 ? 0.16 : 0.45}"/>`
      : '';
  return `${border}<path d="${d}"/>${grid}`;
}

export const draw = redrawer((shape) => {
  const { parts, fill, stroke, strokeWidth, face } = shape;
  const solid = fill && fill.a === 1;
  const filled = fill === null ? '' : paint(inside(parts), fill, shape);
  if (!stroke) return { fill: solid && colorOf(fill, face), svg: filled };
  const cells = parts.flatMap((part) => along(part, strokeWidth, face));
  const line = `<g fill="${colorOf(stroke, face)}">${paint(cells, { ...stroke, a: 1 }, shape)}</g>`;
  return { fill: solid && colorOf(fill, face), svg: filled + line };
});

/* The office is a file like any other. */
export const title = (text: string) => `${text}<small>.xlsx</small>`;

const letter = (column: number) => String.fromCharCode(65 + column);

/* What surrounds the plan: formula bar, column letters and row numbers.
   cell: where the selected person sits, if there is one, formula: the text for the bar,
   nowhere: what stands for a missing desk */
export function edges({ cols, cells }: Room, { selected, cell, formula, nowhere }: Surroundings) {
  const rows = cells.length / cols;
  const [column, row] = cell !== undefined ? [cell % cols, Math.floor(cell / cols)] : [];
  const everything = `A1:${letter(cols - 1)}${rows}`;
  const place = !selected
    ? everything
    : column !== undefined
      ? letter(column) + (row! + 1)
      : nowhere;
  const heads = (n: number, at: number | undefined, text: (i: number) => string | number) =>
    Array.from({ length: n }, (_, i) => `<i class="${i === at ? 'on' : ''}">${text(i)}</i>`).join(
      '',
    );
  return `<p class="formula"><b>${place}</b><i>fx</i><span>${formula}</span></p>
    <div class="letters">${heads(cols, column, letter)}</div>
    <div class="numbers">${heads(rows, row, (i) => i + 1)}</div>`;
}
