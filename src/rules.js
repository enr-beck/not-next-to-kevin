/* The wishes and when they are fulfilled. No text here, that is in src/lang. */

export const PEOPLE = [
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
export const OBJECTS = ['printer', 'coffee', 'palm', 'boss'];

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
export const ROWS = 3;

const row = (cell, cols) => Math.floor(cell / cols);
const col = (cell, cols) => cell % cols;

/* Next to each other means left, right, in front or behind, never diagonal. */
export const adjacent = (a, b, cols) =>
  Math.abs(row(a, cols) - row(b, cols)) + Math.abs(col(a, cols) - col(b, cols)) === 1;

const between = (x, a, b, cols) => adjacent(x, a, cols) && adjacent(x, b, cols) && a + b === 2 * x;

/* A wish is { type, who, other?, third?, object?, side?, count? }.
   Each test gets the desk of everyone involved and the room { cols, cells }. */
const besideObject = (w, [me], room) =>
  room.cells.some((c, i) => c === w.object && adjacent(me, i, room.cols));
const isCorner = (cell, cols) =>
  [0, ROWS - 1].includes(row(cell, cols)) && [0, cols - 1].includes(col(cell, cols));

export const neighbours = (cell, room) =>
  room.cells.filter((c, i) => c === 'desk' && adjacent(cell, i, room.cols)).length;

const TESTS = {
  window: (w, [me], r) => row(me, r.cols) === 0,
  noWindow: (w, [me], r) => row(me, r.cols) !== 0,
  corner: (w, [me], r) => isCorner(me, r.cols),
  noCorner: (w, [me], r) => !isCorner(me, r.cols),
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

/* Every wish that could be made in this room, true or not. */
export function allWishes(people, room) {
  const list = [];
  const objects = OBJECTS.filter((o) => room.cells.includes(o));
  for (const who of people) {
    for (const type of ['window', 'noWindow', 'corner', 'noCorner']) list.push({ type, who });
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
      ])
        list.push({ type, who, other });
      for (const third of others)
        if (other < third) list.push({ type: 'between', who, other, third });
    }
  }
  return list;
}
