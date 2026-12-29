/* The style "fax machine": black toner on thermal paper. Without colours, every hue gets a hatching of
   its own, as in old coats of arms: red is striped upright, blue lies flat, green and purple slant. */
import './fax.css';
import {
  hsl,
  redrawer,
  type Color,
  type Drawing,
  type Part,
  type Shape,
  type Stroked,
} from './redraw.ts';
import type { Room } from './rules.ts';
import type { Surroundings } from './styles.ts';

const INK = '#1b1a1f';
const PAPER = '#fbfaf5';
/* The machine only knows whole dots. This is the side of one, in the units of the drawings. */
const DOT = 0.8;
/* How much toner a light, a medium and a dark colour get */
const TONER = [0.16, 0.34, 0.54];
/* Smaller shapes have no room for a hatching and become black or white. */
const SMALL = 8;

/* Each hatching is one tile. share: how much of it is black */
type Tile = [size: number, turn: number, d: string];
const HATCHINGS = {
  dots: (share: number): Tile => {
    const side = Math.sqrt(share * 8);
    const at = (v: number) => v - side / 2;
    return [4, 0, [1, 3].map((v) => `M${at(v)} ${at(v)}h${side}v${side}h${-side}z`).join('')];
  },
  upright: (share: number): Tile => [3, 0, `M0 0h${3 * share}v3H0z`],
  flat: (share: number): Tile => [3, 0, `M0 0h3v${3 * share}H0z`],
  rising: (share: number): Tile => [3, 45, `M0 0h${3 * share}v3H0z`],
  falling: (share: number): Tile => [3, -45, `M0 0h${3 * share}v3H0z`],
};
const tile = (id: string, [size, turn, d]: Tile, back: boolean) =>
  `<pattern id="fax-${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})">
    ${back ? `<path d="M0 0h${size}v${size}H0z" fill="${PAPER}"/>` : ''}<path d="${d}" fill="${INK}"/></pattern>`;
const tiles = Object.entries(HATCHINGS).flatMap(([name, hatching]) =>
  TONER.map((share, i) => tile(`${name}-${i}`, hatching(share), true)),
);
/* All drawings share these tiles. The dialog shows them in the other styles as well. */
document.body.insertAdjacentHTML(
  'beforeend',
  `<svg width="0" height="0" style="position: absolute" aria-hidden="true"><defs>${tiles.join('')}${tile('shadow', HATCHINGS.dots(0.2), false)}</defs></svg>`,
);

/* Brown is dotted like yellow: wood, and dark skin. */
function hatchingFor({ h, s }: ReturnType<typeof hsl>): keyof typeof HATCHINGS {
  if (s < 0.2) return 'dots';
  if (h >= 320 || h < (s < 0.5 ? 12 : 24)) return 'upright';
  if (h < 70) return 'dots';
  if (h < 170) return 'rising';
  return h < 250 ? 'flat' : 'falling';
}

function tonerFor(color: Color, size: number) {
  const tone = hsl(color);
  const { l, s } = tone;
  if (size < SMALL) return l > 0.55 ? PAPER : INK;
  /* Light skin stays white, so that faces are the calmest part of the picture. */
  if (l > 0.86 || (l > 0.7 && tone.h > 12 && tone.h < 42) || (s < 0.2 && l > 0.8)) return PAPER;
  if (l < 0.24 || (s < 0.2 && l < 0.36)) return INK;
  return `url(#fax-${hatchingFor(tone)}-${l > 0.6 ? 0 : l > 0.45 ? 1 : 2})`;
}

/* Every line runs along whole dots, so slanted ones become stairs. */
function stairs(parts: Part[], closed: boolean) {
  const snap = (v: number) => Math.round(v / DOT);
  const put = (v: number) => Math.round(v * DOT * 10) / 10;
  return parts
    .map((part) => {
      let [x, y] = part[0]!.map(snap) as [number, number];
      let d = `M${put(x)} ${put(y)}`;
      part.slice(1).forEach(([toX, toY], i) => {
        const [fromX, fromY] = part[i]!;
        const steps = Math.ceil(Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY)) / DOT) || 1;
        for (let n = 1; n <= steps; n++) {
          const nextX = snap(fromX + ((toX - fromX) * n) / steps);
          const nextY = snap(fromY + ((toY - fromY) * n) / steps);
          if (nextX !== x) d += `H${put(nextX)}`;
          if (nextY !== y) d += `V${put(nextY)}`;
          [x, y] = [nextX, nextY];
        }
      });
      return d.replace(/(H[\d.-]+)+(?=H)/g, '').replace(/(V[\d.-]+)+(?=V)/g, '');
    })
    .map((d) => d + (closed ? 'z' : ''))
    .join('');
}

const stroke = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="square"/>`;

/* A white edge keeps black things apart from each other, and from the dark page at night. */
const halo = (d: string, { face, size }: Shape, width: number) =>
  face && size >= 6 && size < 30 ? '' : stroke(d, PAPER, width + (size < SMALL ? 1 : 2.2));

function filled(shape: Shape): Drawing {
  const { parts, fill, size, face } = shape;
  const d = stairs(parts, true);
  if (fill && fill.a < 0.5)
    return hsl(fill).l < 0.5 && size >= SMALL
      ? { svg: `<path d="${d}" fill="url(#fax-shadow)"/>` }
      : { svg: '' };
  const edge = size < SMALL ? 0.8 : 1.5;
  /* Freckles and eyes are black. The colour of lit windows comes from the style sheet. */
  const dot = face && size < 6;
  const outline = dot ? '' : stroke(d, INK, edge);
  const mouth = face && fill && hsl(fill).l < 0.35;
  const color = dot || mouth ? INK : fill && tonerFor(fill, size);
  return { fill: color, svg: `${halo(d, shape, edge)}<path d="${d}"/>${outline}` };
}

function lined(shape: Stroked) {
  const { parts, stroke: color, strokeWidth, face, round } = shape;
  const d = stairs(parts, round);
  const width = Math.max(strokeWidth, 1);
  if (hsl(color).l < 0.6) return halo(d, shape, width) + stroke(d, INK, width);
  /* White lines need a black edge, except for a mouth in a beard. */
  return (face ? '' : stroke(d, INK, width + 1.4)) + stroke(d, PAPER, width);
}

export const draw = redrawer((shape) => {
  /* Some lines do not say that they have no filling. */
  const line = shape.fill === null || (!shape.fill && shape.stroke);
  const area: Drawing = line ? { svg: '' } : filled(shape);
  return shape.stroke ? { ...area, svg: area.svg + lined(shape) } : area;
});

/* The line that a fax machine prints on top of every page. `fax` has its texts. */
export const edges = (room: Room, { fax }: Surroundings) =>
  `<p class="sender">${fax.map((text) => `<span>${text}</span>`).join('')}</p>`;
