/* Computes the puzzle of a day from its date, and those of the free play from their number. Changing anything here, in rules.js or in random.js
   changes past puzzles too. Then raise VERSION, so that saved games of the old ones are dropped. */
import {
  OBJECTS,
  PEOPLE,
  ROWS,
  WEEK,
  allWishes,
  fulfilled,
  involved,
  neighbours,
} from './rules.js';
import { random } from './random.js';
import { difficulty, solutions } from './solver.js';

export const VERSION = 1;
export const FIRST_DAY = '2026-12-01';

/* Days are plain texts such as 2026-12-28 and always the local date of the player. */
const utc = (day) => Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10));
export const addDays = (day, n) => new Date(utc(day) + n * 864e5).toISOString().slice(0, 10);
/* Not every text of digits is a day, 2026-02-30 is not. */
export const isDay = (day) => !Number.isNaN(utc(day)) && addDays(day, 0) === day;
export const numberOf = (day) => Math.round((utc(day) - utc(FIRST_DAY)) / 864e5) + 1;
export const weekday = (day) => (new Date(utc(day)).getUTCDay() + 6) % 7;
export const localDay = (d = new Date()) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

const MOST_PER_TYPE = 2;
const MOST_PER_PERSON = 3;
/* Two wishes about the same thing between the same people say (almost) the same. */
const topic = (w) => {
  const kind = { notNext: 'next', notRow: 'row', rightOf: 'leftOf', noWindow: 'window' };
  const about = w.object ?? w.side ?? '';
  return `${kind[w.type] ?? w.type.replace('noO', 'o').replace('noC', 'c')}:${about}:${involved(w).sort()}`;
};

function attempt(rnd, plan) {
  const cells = ROWS * plan.cols;
  const objects = rnd.shuffle(OBJECTS).slice(0, 3);
  const kinds = [...objects, ...Array(plan.people).fill('desk')];
  while (kinds.length < cells) kinds.push('gap');
  const room = { cols: plan.cols, cells: rnd.shuffle(kinds) };
  const desks = room.cells.flatMap((c, i) => (c === 'desk' ? [i] : []));
  if (desks.some((d) => !neighbours(d, room))) return null;

  /* Kevin is always there, the game is named after him. */
  const others = rnd.shuffle(PEOPLE.filter((p) => p !== 'kevin')).slice(0, plan.people - 1);
  const people = rnd.shuffle(['kevin', ...others]);
  const seats = Object.fromEntries(people.map((p, i) => [p, desks[i]]));
  const all = rnd.shuffle(allWishes(people, room));
  const wishes = [];
  const allowed = plan.open ? 1 : 0;
  const fits = (w) =>
    wishes.filter((x) => x.type === w.type).length < MOST_PER_TYPE &&
    wishes.filter((x) => x.who === w.who).length < MOST_PER_PERSON &&
    !wishes.some((x) => topic(x) === topic(w));
  if (plan.open) wishes.push(all.find((w) => !fulfilled(w, seats, room)));
  const truths = all.filter((w) => fulfilled(w, seats, room));

  for (const p of people) {
    const w = truths.find((x) => x.who === p && fits(x));
    if (w && !wishes.some((x) => x.who === p)) wishes.push(w);
  }
  const unique = (list) => solutions(people, room, list, allowed).length === 1;
  let ok = unique(wishes);
  for (const w of truths) {
    if (ok) break;
    if (!fits(w)) continue;
    wishes.push(w);
    ok = unique(wishes);
  }
  if (!ok) return null;

  /* Drop what is not needed, but everybody keeps at least one wish. */
  for (const w of rnd.shuffle(wishes)) {
    if (wishes.filter((x) => x.who === w.who).length < 2) continue;
    const rest = wishes.filter((x) => x !== w);
    const [only, second] = solutions(people, room, rest, allowed);
    if (!second && only.broken === allowed) wishes.splice(wishes.indexOf(w), 1);
  }
  if (solutions(people, room, wishes, allowed)[0].broken !== allowed) return null;
  /* `people` is in the order of the desks. Shown like that it would give the solution away. */
  const staff = PEOPLE.filter((p) => people.includes(p));
  if (plan.level && difficulty(people, room, wishes) !== plan.level) return null;
  return {
    ...plan,
    room,
    staff,
    seats,
    wishes: staff
      .flatMap((p) => wishes.filter((w) => w.who === p))
      .map((w) => ({ ...w, line: rnd.int(3) })),
  };
}

/* id: the date or the id of a free puzzle. It is the start of the random sequence, and the game is
   saved under it. */
function generate(id, plan) {
  for (let n = 0; n < 2000; n++) {
    const found = attempt(random(`not-next-to-kevin/${VERSION}/${id}/${n}`), plan);
    if (found) return { id, tries: n + 1, ...found };
  }
  throw new Error(`No puzzle for ${id}`);
}

export const puzzleOf = (day) => ({
  day,
  number: numberOf(day),
  ...generate(day, WEEK[weekday(day)]),
});

/* Free play: any number of puzzles, each as difficult as those of one weekday. */
export const LEVELS = { easy: WEEK[0], medium: WEEK[3], hard: WEEK[5], open: WEEK[6] };

/* The id never looks like a date. It is also what a link to the puzzle ends with. */
export const freeId = (level, number) => `free-${level}-${number}`;
export function parseFree(id) {
  const [, level, number] = /^free-([a-z]+)-([1-9]\d{0,5})$/.exec(id) ?? [];
  return Object.hasOwn(LEVELS, level) ? { level, number: +number } : null;
}
export const freePuzzle = (level, number) => ({
  free: level,
  number,
  ...generate(freeId(level, number), LEVELS[level]),
});
