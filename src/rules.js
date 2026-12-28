/* The wishes and when they are fulfilled. No text here, that is in src/lang. */

const FIRST_PEOPLE = [
  'kevin',
  'gisela',
  'yusuf',
  'ingrid',
  'bjoern',
  'aylin',
  'dieter',
  'chantal',
  'timo',
  'svetlana',
  'horst',
  'mei',
];
/* Their order is part of every puzzle, so new people only go at the end. */
export const PEOPLE = [
  ...FIRST_PEOPLE,
  'renate',
  'juergen',
  'priya',
  'torben',
  'olaf',
  'fatou',
  'leif',
  'beate',
];
/* The meeting room fills two cells next to each other in a row. */
export const OBJECTS = ['printer', 'coffee', 'palm', 'boss', 'meeting'];

/* What each weekday is like, starting with Monday.
   level 1: solvable by combining wishes one after the other.
   level 2: at least once you have to think "if she sat there, then ...".
   open: exactly one wish cannot be fulfilled. */
export const WEEK = [
  { stars: 1, cols: 3, people: 6, level: 1 },
  { stars: 2, cols: 4, people: 7, level: 1 },
  { stars: 3, cols: 3, people: 6, open: true },
  { stars: 3, cols: 4, people: 8, level: 1 },
  { stars: 4, cols: 4, people: 8, level: 2 },
  { stars: 5, cols: 4, people: 9, level: 2 },
  { stars: 5, cols: 4, people: 7, open: true },
];
/* The same week, but the days with an open wish are rated as well.
   conflict: at least and at most so many wishes are needed to see that they contradict each other,
   which is how you find the open one. Its level is that of everything after that. */
const RATED_WEEK = WEEK.map((plan) =>
  !plan.open
    ? plan
    : plan.stars < 5
      ? { ...plan, level: 1, conflict: [2, 3] }
      : { ...plan, level: 2, conflict: [3, 4] },
);

/* What puzzles are made of. A day keeps the edition it was published with, and so does a free
   puzzle, so an edition must never change once it is published. For new people, wishes or rooms add
   another one that begins on a day in the future.
   week: what each weekday is like, people: who can be there, types: the wishes, small: the objects of one cell,
   rooms: with meeting rooms and deep rooms */
const FIRST_TYPES = [
  'window',
  'noWindow',
  'corner',
  'noCorner',
  'wall',
  'object',
  'noObject',
  'count',
  'next',
  'notNext',
  'row',
  'notRow',
  'column',
  'leftOf',
  'rightOf',
  'closer',
  'between',
];
const SECOND_TYPES = [...FIRST_TYPES, 'back', 'apart', 'diagonal'];
const SMALL = ['printer', 'coffee', 'palm', 'boss'];
export const EDITIONS = [
  {
    number: 1,
    from: '2026-12-01',
    week: WEEK,
    people: FIRST_PEOPLE,
    types: FIRST_TYPES,
    small: SMALL,
    rooms: false,
  },
  {
    number: 2,
    from: '2027-01-01',
    week: WEEK,
    people: FIRST_PEOPLE,
    types: SECOND_TYPES,
    small: SMALL,
    rooms: true,
  },
  {
    number: 3,
    from: '2027-01-04',
    week: RATED_WEEK,
    people: FIRST_PEOPLE,
    types: SECOND_TYPES,
    small: SMALL,
    rooms: true,
  },
  {
    number: 4,
    from: '2027-01-11',
    week: RATED_WEEK,
    people: PEOPLE,
    types: SECOND_TYPES,
    small: SMALL,
    rooms: true,
  },
];

const row = (cell, cols) => Math.floor(cell / cols);
const col = (cell, cols) => cell % cols;

/* Next to each other means left, right, in front or behind, never diagonal. */
export const adjacent = (a, b, cols) =>
  Math.abs(row(a, cols) - row(b, cols)) + Math.abs(col(a, cols) - col(b, cols)) === 1;
const diagonal = (a, b, cols) =>
  Math.abs(row(a, cols) - row(b, cols)) === 1 && Math.abs(col(a, cols) - col(b, cols)) === 1;

const between = (x, a, b, cols) => adjacent(x, a, cols) && adjacent(x, b, cols) && a + b === 2 * x;

/* A wish is { type, who, other?, third?, object?, side?, count? }.
   Each test gets the desk of everyone involved and the room { cols, cells }. */
const besideObject = (w, [me], room) =>
  room.cells.some((c, i) => c === w.object && adjacent(me, i, room.cols));
const lastRow = ({ cols, cells }) => cells.length / cols - 1;
const isCorner = (cell, room) =>
  [0, lastRow(room)].includes(row(cell, room.cols)) &&
  [0, room.cols - 1].includes(col(cell, room.cols));

export const neighbours = (cell, room) =>
  room.cells.filter((c, i) => c === 'desk' && adjacent(cell, i, room.cols)).length;

const TESTS = {
  window: (w, [me], r) => row(me, r.cols) === 0,
  noWindow: (w, [me], r) => row(me, r.cols) !== 0,
  corner: (w, [me], r) => isCorner(me, r),
  noCorner: (w, [me], r) => !isCorner(me, r),
  wall: (w, [me], r) => col(me, r.cols) === (w.side === 'left' ? 0 : r.cols - 1),
  object: besideObject,
  noObject: (w, s, r) => !besideObject(w, s, r),
  count: (w, [me], r) => neighbours(me, r) === w.count,
  next: (w, [me, o], r) => adjacent(me, o, r.cols),
  notNext: (w, [me, o], r) => !adjacent(me, o, r.cols),
  row: (w, [me, o], r) => row(me, r.cols) === row(o, r.cols),
  notRow: (w, [me, o], r) => row(me, r.cols) !== row(o, r.cols),
  column: (w, [me, o], r) => col(me, r.cols) === col(o, r.cols),
  leftOf: (w, [me, o], r) => col(me, r.cols) < col(o, r.cols),
  rightOf: (w, [me, o], r) => col(me, r.cols) > col(o, r.cols),
  closer: (w, [me, o], r) => row(me, r.cols) < row(o, r.cols),
  between: (w, [me, a, b], r) => between(me, a, b, r.cols),
  back: (w, [me], r) => row(me, r.cols) === lastRow(r),
  apart: (w, [me, o], r) => !adjacent(me, o, r.cols) && !diagonal(me, o, r.cols),
  diagonal: (w, [me, o], r) => diagonal(me, o, r.cols),
};
export const TYPES = Object.keys(TESTS);

export const involved = (w) => [w.who, w.other, w.third].filter((p) => p !== undefined);
export const holds = (w, desks, room) => TESTS[w.type](w, desks, room);
/* seats: { person: cell } */
export const fulfilled = (w, seats, room) =>
  holds(
    w,
    involved(w).map((p) => seats[p]),
    room,
  );

/* Every wish that could be made in this room, true or not. Their order is part of every puzzle, so
   the wishes of an older edition must stay in the same order among themselves. */
export function allWishes(people, room) {
  const list = [];
  const objects = OBJECTS.filter((o) => room.cells.includes(o));
  for (const who of people) {
    for (const type of ['window', 'noWindow', 'corner', 'noCorner', 'back'])
      list.push({ type, who });
    for (const side of ['left', 'right']) list.push({ type: 'wall', who, side });
    for (const count of [1, 2, 3]) list.push({ type: 'count', who, count });
    for (const object of objects)
      for (const type of ['object', 'noObject']) list.push({ type, who, object });
    const others = people.filter((p) => p !== who);
    for (const other of others) {
      for (const type of [
        'next',
        'notNext',
        'row',
        'notRow',
        'column',
        'leftOf',
        'rightOf',
        'closer',
        'apart',
        'diagonal',
      ])
        list.push({ type, who, other });
      for (const third of others)
        if (other < third) list.push({ type: 'between', who, other, third });
    }
  }
  return list;
}
