/* Computes the puzzle of a day from its date, and those of the free play from their number. Past
   puzzles must stay as they are, so anything new belongs into a new edition, see rules.js. */
import { EDITIONS, PEOPLE, allWishes, fulfilled, involved, neighbours } from './rules.js';
import { random } from './random.js';
import { difficulty, openDifficulty, solutions } from './solver.js';

export const FIRST_DAY = EDITIONS[0].from;
const LATEST = EDITIONS.at(-1);

/* Days are plain texts such as 2026-12-28 and always the local date of the player. */
const utc = (day) => Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10));
export const addDays = (day, n) => new Date(utc(day) + n * 864e5).toISOString().slice(0, 10);
/* Not every text of digits is a day, 2026-02-30 is not. */
export const isDay = (day) => !Number.isNaN(utc(day)) && addDays(day, 0) === day;
export const numberOf = (day) => Math.round((utc(day) - utc(FIRST_DAY)) / 864e5) + 1;
export const weekday = (day) => (new Date(utc(day)).getUTCDay() + 6) % 7;
export const localDay = (d = new Date()) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

const ROWS = 3;
const MOST_PER_TYPE = 2;
const MOST_PER_PERSON = 3;
/* Two wishes about the same thing between the same people say (almost) the same. */
const topic = (w) => {
  const kind = {
    notNext: 'next',
    apart: 'next',
    diagonal: 'next',
    notRow: 'row',
    rightOf: 'leftOf',
    noWindow: 'window',
    back: 'window',
  };
  const about = w.object ?? w.side ?? '';
  return `${kind[w.type] ?? w.type.replace('noO', 'o').replace('noC', 'c')}:${about}:${involved(w).sort()}`;
};

/* Is it as difficult as planned? Before edition 3, puzzles with an open wish were not rated. */
function suits(plan, people, room, wishes) {
  if (!plan.level) return true;
  if (!plan.open) return difficulty(people, room, wishes) === plan.level;
  const [least, most] = plan.conflict;
  const { conflict, level } = openDifficulty(people, room, wishes, most);
  return conflict >= least && level === plan.level;
}

/* Three objects and the desks, anywhere in the room. */
function simpleRoom(rnd, plan, edition) {
  const objects = rnd.shuffle(edition.small).slice(0, 3);
  const kinds = [...objects, ...Array(plan.people).fill('desk')];
  while (kinds.length < ROWS * plan.cols) kinds.push('gap');
  return { cols: plan.cols, cells: rnd.shuffle(kinds) };
}

/* Every third wide room is turned into a deep one with four rows, and every second room has a
   meeting room. */
function variedRoom(rnd, plan, edition) {
  const size = ROWS * plan.cols;
  const cols = plan.cols > ROWS && rnd.int(3) === 0 ? ROWS : plan.cols;
  if (rnd.int(2)) return { ...simpleRoom(rnd, plan, edition), cols };
  const left = rnd.int(size / cols) * cols + rnd.int(cols - 1);
  const others = size - 2;
  const objects = rnd.shuffle(edition.small).slice(0, Math.min(2, others - plan.people));
  const kinds = [...objects, ...Array(plan.people).fill('desk')];
  while (kinds.length < others) kinds.push('gap');
  const cells = rnd.shuffle(kinds);
  cells.splice(left, 0, 'meeting', 'meeting');
  return { cols, cells };
}

function attempt(rnd, plan, edition) {
  const room = (edition.rooms ? variedRoom : simpleRoom)(rnd, plan, edition);
  const desks = room.cells.flatMap((c, i) => (c === 'desk' ? [i] : []));
  if (desks.some((d) => !neighbours(d, room))) return null;

  /* Kevin is always there, the game is named after him. */
  const others = rnd.shuffle(edition.people.filter((p) => p !== 'kevin')).slice(0, plan.people - 1);
  const people = rnd.shuffle(['kevin', ...others]);
  const seats = Object.fromEntries(people.map((p, i) => [p, desks[i]]));
  const all = rnd.shuffle(allWishes(people, room).filter((w) => edition.types.includes(w.type)));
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
  if (!suits(plan, people, room, wishes)) return null;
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
function generate(id, plan, edition) {
  for (let n = 0; n < 2000; n++) {
    const found = attempt(random(`not-next-to-kevin/${edition.number}/${id}/${n}`), plan, edition);
    if (found) return { id, tries: n + 1, ...found };
  }
  throw new Error(`No puzzle for ${id}`);
}

const editionOf = (day) => EDITIONS.findLast((e) => e.from <= day);
/* Only the tests ask for another edition than that of the day. */
export const puzzleOf = (day, edition = editionOf(day)) => ({
  day,
  number: numberOf(day),
  ...generate(day, edition.week[weekday(day)], edition),
});

/* Free play: any number of puzzles, each as difficult as those of one weekday. */
const levelsOf = ({ week }) => ({ easy: week[0], medium: week[3], hard: week[5], open: week[6] });
export const LEVELS = levelsOf(LATEST);

/* The id never looks like a date. It is also what a link to the puzzle ends with. It names the
   edition, except for the first one: free-easy-12, free4-easy-12. */
export const freeId = (level, number, edition = LATEST.number) =>
  `free${edition === 1 ? '' : edition}-${level}-${number}`;
export function parseFree(id) {
  const [, name, level, number] = /^free([2-9]?)-([a-z]+)-([1-9]\d{0,5})$/.exec(id) ?? [];
  const edition = +name || 1;
  if (!Object.hasOwn(LEVELS, level) || !EDITIONS[edition - 1]) return null;
  return { level, number: +number, edition };
}
export const freePuzzle = (level, number, edition = LATEST.number) => ({
  free: level,
  number,
  ...generate(
    freeId(level, number, edition),
    levelsOf(EDITIONS[edition - 1])[level],
    EDITIONS[edition - 1],
  ),
});
