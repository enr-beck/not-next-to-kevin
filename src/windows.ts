/* The view out of the office windows. Season and weather come from the date, the light from the clock
   of the player. The weather is made up and has nothing to do with the wishes. */
import { random } from './random.ts';
import type { Style } from './styles.ts';

type Season = 'winter' | 'spring' | 'summer' | 'autumn';
type Weather = 'snow' | 'clouds' | 'clear' | 'fog' | 'rain' | 'leaves';
type Light = 'night' | 'dawn' | 'day' | 'dusk';
interface Scene {
  season: Season;
  weather: Weather;
  light: Light;
  /* How far the sun has come, from 0 to 1 */
  sun: number;
  fairyLights: boolean;
}

const SEASONS: Season[] = ['winter', 'spring', 'summer', 'autumn'];
/* A weather that is listed twice is twice as likely. */
const WEATHER: Record<Season, Weather[]> = {
  winter: ['snow', 'snow', 'snow', 'clouds', 'clear', 'fog'],
  spring: ['clear', 'clouds', 'clouds', 'rain'],
  summer: ['clear', 'clear', 'clouds', 'rain'],
  autumn: ['clear', 'leaves', 'leaves', 'rain', 'fog'],
};
/* Sunrise and sunset in Germany on the clock, from January to December */
const SUNRISE = [8.2, 7.5, 6.5, 6.5, 5.5, 5, 5.3, 6, 6.8, 7.6, 7.4, 8.1];
const SUNSET = [16.7, 17.6, 18.4, 20.3, 21, 21.6, 21.4, 20.6, 19.5, 18.4, 16.7, 16.3];
const TWILIGHT = 0.7;

function lightAt(month: number, time: number): Light {
  const rise = SUNRISE[month - 1]!;
  const set = SUNSET[month - 1]!;
  if (time < rise - TWILIGHT || time >= set + TWILIGHT) return 'night';
  if (time < rise + TWILIGHT) return 'dawn';
  return time < set - TWILIGHT ? 'day' : 'dusk';
}

/* day: such as 2026-12-28, id: of the puzzle, so that free ones differ, now: a Date for the time */
export function sceneOf(day: string, id: string, now: Date): Scene {
  const month = +day.slice(5, 7);
  const season = SEASONS[Math.floor((month % 12) / 3)]!;
  const kinds = WEATHER[season];
  const hour = now.getHours();
  return {
    season,
    weather: kinds[random(`view/${id}`).int(kinds.length)]!,
    light: lightAt(month, hour + now.getMinutes() / 60),
    sun: Math.min(
      0.99,
      Math.max(0, (hour - SUNRISE[month - 1]!) / (SUNSET[month - 1]! - SUNRISE[month - 1]!)),
    ),
    fairyLights: month === 12 || day.slice(5) <= '01-06',
  };
}

/* --- Drawing --- */

type Place = [x: number, y: number];
interface View {
  trees: Place[];
  houses: string;
  snow: string;
  panes: Place[];
}

const LEAVES = { spring: '#f3b3c8', summer: '#4f9a4a', autumn: '#d9822b' };

function tree(x: number, y: number, season: Season) {
  const trunk = `<path d="M${x - 1} ${y}h2v14h-2z" fill="#6b4a30"/>`;
  if (season === 'winter')
    return `${trunk}<path d="M${x} ${y + 3}l-6-8M${x} ${y + 1}l5-8M${x} ${y + 1}v-9" stroke="#6b4a30" stroke-width="1.4" fill="none"/><path d="M${x - 7} ${y - 5}l3 1M${x + 3} ${y - 6}l3-1M${x - 1.5} ${y - 8}h3" stroke="#fff" stroke-width="1.6" fill="none"/>`;
  return `${trunk}<g fill="${LEAVES[season]}"><circle cx="${x - 4}" cy="${y}" r="5"/><circle cx="${x + 4}" cy="${y}" r="5"/><circle cx="${x}" cy="${y - 5}" r="6"/></g>`;
}

const panes = (list: Place[]) => list.map(([x, y]) => `<path d="M${x} ${y}h3v4h-3z"/>`).join('');

/* What stands outside, one part per window. `snow` lies on the roofs, `panes` light up in the dark. */
const VIEWS: View[] = [
  {
    trees: [[78, 26]],
    houses:
      '<path d="M14 13h26v27H14z" fill="#b9a89a"/><path d="M40 22h20v18H40z" fill="#c98f74"/>',
    snow: '<path d="M13 11h28v3H13zM40 20h21v3H40z"/>',
    panes: [
      [18, 18],
      [25, 18],
      [32, 18],
      [18, 26],
      [32, 26],
      [45, 27],
      [52, 27],
    ],
  },
  {
    trees: [[16, 27]],
    houses:
      '<path d="M32 26h22v14H32zM60 24h24v16H60z" fill="#ead9bd"/><path d="M29 27l14-12 14 12zM57 25l15-13 15 13z" fill="#a5533f"/>',
    snow: '<path d="M29 27l14-12 14 12-3-.5-11-8-11 8zM57 25l15-13 15 13-3-.5-12-9-12 9z"/>',
    panes: [
      [37, 30],
      [46, 30],
      [65, 29],
      [75, 29],
    ],
  },
  {
    trees: [
      [22, 27],
      [82, 26],
    ],
    houses:
      '<path d="M46 16h12v24H46z" fill="#d8cdbb"/><path d="M58 27h16v13H58z" fill="#cdbfa9"/><path d="M45 17l7-14 7 14zM58 28l3-6h11l4 6z" fill="#5f6f78"/>',
    snow: '<path d="M46.500 14l5.500-11 5.500 11-5.500-4zM60 24l1-3h11l2 3z"/>',
    panes: [
      [50, 21],
      [62, 31],
      [68, 31],
    ],
  },
  {
    trees: [[70, 25]],
    houses:
      '<path d="M18 20h32v20H18z" fill="#a9b7bd"/><path d="M24 10h5v10h-5z" fill="#8f5f50"/><path d="M50 28h10v12H50z" fill="#d2b48c"/>',
    snow: '<path d="M17 18h34v3H17zM23.500 8.500h6v2.500h-6zM50 26.500h11v2.500H50z"/>',
    panes: [
      [23, 25],
      [31, 25],
      [39, 25],
      [23, 32],
      [39, 32],
      [53, 32],
    ],
  },
];

const GROUND: Record<Season, string> = {
  winter: '#f4f8fb',
  spring: '#8dbb62',
  summer: '#79ad55',
  autumn: '#b79a56',
};
const BULBS = ['#ff6b57', '#ffd45c', '#6fd08c', '#6bbcf0', '#ff9ecb'];

function skyOf({ weather, light, sun }: Scene, i: number, cols: number) {
  const clear = weather === 'clear' || weather === 'leaves';
  if (light === 'night') {
    if (!clear) return '';
    const stars = [
      [20, 6],
      [38, 12],
      [63, 5],
      [80, 13],
    ].map(([x, y]) => `<circle cx="${((x! + i * 23) % 80) + 10}" cy="${y}" r=".8"/>`);
    const moon =
      i === cols - 1
        ? '<path d="M66 4a7 7 0 1 0 7 10 7.500 7.500 0 0 1-7-10z" fill="#fdf2c4"/>'
        : '';
    return `<g fill="#fff">${stars.join('')}</g>${moon}`;
  }
  if (!clear && weather !== 'clouds') return '';
  const place = sun * cols;
  if (Math.floor(place) !== i) return '';
  const x = 25 + 50 * (place - i);
  const y = 24 - 16 * Math.sin(Math.PI * sun);
  return `<circle cx="${x}" cy="${y}" r="9" fill="#fff4b8" opacity=".4"/><circle cx="${x}" cy="${y}" r="5.500" fill="#ffe27a"/>`;
}

function cloudsOf({ weather }: Scene, i: number) {
  if (weather === 'clear' || weather === 'fog') return '';
  const x = 14 + ((i * 37) % 45);
  return `<g class="cloud" fill="#fff" opacity="${weather === 'clouds' ? 0.9 : 0.5}"><path d="M${x} 14a4 4 0 0 1 3-7 7 7 0 0 1 13-1 5 5 0 0 1 6 8z"/></g>`;
}

function garland(i: number) {
  const bulbs = [12, 31, 50, 69, 88].map((x, n) => {
    const y = 1.5 + 5 * (1 - ((x - 50) / 50) ** 2);
    return `<circle cx="${x}" cy="${y + 1.5}" r="1.900" fill="${BULBS[(n + i * 2) % 5]}"/>`;
  });
  return `<svg class="garland" viewBox="0 0 100 12" preserveAspectRatio="none"><path d="M0 1.500Q50 11.500 100 1.500" fill="none" stroke="#24452f" stroke-width="1"/></svg>
    <svg class="garland bulbs" viewBox="0 0 100 12">${bulbs.join('')}</svg>`;
}

function windowOf(scene: Scene, i: number, cols: number) {
  const { season, weather, fairyLights } = scene;
  const view = VIEWS[i % VIEWS.length]!;
  return `<span style="--i: ${i}"><svg class="view" viewBox="0 0 100 40" preserveAspectRatio="xMidYMax slice">
    ${skyOf(scene, i, cols)}${cloudsOf(scene, i)}
    <g class="scenery">${view.houses}${season === 'winter' ? `<g fill="#fff">${view.snow}</g>` : ''}
    ${view.trees.map(([x, y]) => tree(x, y, season)).join('')}
    <path d="M0 37q25-3 50-1t50-1v5H0z" fill="${GROUND[season]}"/></g>
    <g class="panes">${panes(view.panes)}</g></svg>
    <i class="${weather}"></i>${fairyLights ? garland(i) : ''}</span>`;
}

const PIGEON = `<svg class="pigeon" viewBox="0 0 30 24"><path d="M4 13l-4 5 9 0z" fill="#59636e"/><path d="M3 16c4-8 10-8 15-6 1 7-3 11-8 11-4 0-6-2-7-5z" fill="#8d99a5"/><path d="M6 15c4-4 7-3 9-2-1 4-5 5-9 2z" fill="#6c7783"/><path d="M10 20v4M13 20v4" stroke="#d9694f" stroke-width="1.300"/><g class="head"><path d="M14 13c0-6 1-10 5-10s5 4 3 7-4 5-8 3z" fill="#7a8794"/><path d="M14.500 11c2 1.500 5 1.500 7 0-1 2.500-3 4-7 3z" fill="#5fa08a"/><path d="M23 6l4 1.500-4 1z" fill="#e8b45a"/><circle cx="20.500" cy="6" r="1" fill="#e8572f"/></g></svg>`;

/* Draws only when something has changed, otherwise every move would restart the snow.
   style: the art style from styles.ts */
export function drawWindows(
  element: HTMLElement,
  scene: Scene,
  cols: number,
  style: Pick<Style, 'id' | 'draw'>,
) {
  const key = JSON.stringify([scene, cols, style.id]);
  if (element.dataset.scene === key) return;
  element.dataset.scene = key;
  element.dataset.light = scene.light;
  element.dataset.weather = scene.weather;
  element.dataset.season = scene.season;
  const windows = Array.from({ length: cols }, (_, i) => windowOf(scene, i, cols));
  /* The pigeon sleeps at night. */
  const visitor = scene.light === 'night' ? '' : `<b>${PIGEON}</b>`;
  element.innerHTML = style.draw(windows.join('') + visitor);
  const visit = element.querySelector('b');
  if (!visit) return;
  const land = () =>
    visit.style.setProperty('--window', String(Math.floor(Math.random() * cols) + 1));
  land();
  /* Next time it may choose another window. The bobbing head inside has an animation of its own. */
  visit.addEventListener('animationiteration', (e) => {
    if (e.animationName === 'visit') land();
  });
}
