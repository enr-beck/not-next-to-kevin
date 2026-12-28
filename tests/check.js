/* Checks every puzzle of a year and all texts, without a browser. */
import assert from 'node:assert/strict';
import { languages } from '../src/lang/index.js';
import { FIRST_DAY, addDays, localDay, numberOf, puzzleOf, weekday } from '../src/puzzle.js';
import { OBJECTS, PEOPLE, TYPES, WEEK, fulfilled, involved } from '../src/rules.js';
import { dayKey, save } from '../src/store.js';
import { statistics } from '../src/calendar.js';
import { difficulty, solutions } from '../src/solver.js';

const DAYS = 366;

/* Tries every seating without any shortcut, as an independent check of the solver. */
function count(puzzle) {
  const desks = puzzle.room.cells.flatMap((c, i) => (c === 'desk' ? [i] : []));
  const open = puzzle.open ? 1 : 0;
  let n = 0;
  const go = (i, seats, free) => {
    if (i === puzzle.staff.length) {
      if (puzzle.wishes.filter((w) => !fulfilled(w, seats, puzzle.room)).length <= open) n++;
      return;
    }
    for (const d of free)
      go(
        i + 1,
        { ...seats, [puzzle.staff[i]]: d },
        free.filter((x) => x !== d),
      );
  };
  go(0, {}, desks);
  return n;
}

const used = new Set();
for (let i = 0; i < DAYS; i++) {
  const day = addDays(FIRST_DAY, i);
  const p = puzzleOf(day);
  const plan = WEEK[weekday(day)];
  const open = plan.open ? 1 : 0;
  assert.equal(p.number, i + 1);
  assert.equal(p.staff.length, plan.people);
  assert.ok(p.staff.includes('kevin'), `${day}: Kevin is there`);
  const found = solutions(p.staff, p.room, p.wishes, open);
  assert.equal(found.length, 1, `${day}: exactly one solution`);
  assert.equal(found[0].broken, open, `${day}: open wishes`);
  assert.deepEqual({ ...found[0].seats }, p.seats, `${day}: the solution that hints use`);
  if (plan.level) assert.equal(difficulty(p.staff, p.room, p.wishes).level, plan.level, day);
  for (const who of p.staff)
    assert.ok(
      p.wishes.some((w) => w.who === who),
      `${day}: ${who} has a wish`,
    );
  assert.deepEqual([...p.hints].sort(), [...p.staff].sort());
  assert.deepEqual(
    p.staff,
    PEOPLE.filter((x) => p.staff.includes(x)),
    `${day}: order gives nothing away`,
  );
  if (i < 14 && p.staff.length < 8) assert.equal(count(p), 1, `${day}: full search`);
  for (const w of p.wishes) used.add(w.type);
}
assert.deepEqual([...used].sort(), [...TYPES].sort(), 'every kind of wish appears');
assert.deepEqual(puzzleOf('2026-12-28'), puzzleOf('2026-12-28'));
assert.equal(weekday('2026-12-28'), 0);
assert.equal(numberOf('2027-01-01'), 32);
assert.equal(localDay(new Date(2026, 0, 5, 23, 59)), '2026-01-05');

/* Days 1 to 3 and 6 to 7 on time, day 4 later, day 5 only started. The fastest ones used hints. */
assert.deepEqual(statistics('2026-12-08'), { solved: 0, best: undefined, longest: 0 });
const won = (seconds, onTime = true, fixed = []) => ({ won: true, seconds, onTime, fixed });
const games = [won(90), won(20, true, ['kevin']), won(75), won(80, false)];
games.push({ won: false, seconds: 5, fixed: [] }, won(300), { ...won(30), hints: 1 });
games.forEach((game, i) => save(dayKey(addDays(FIRST_DAY, i)), game));
assert.deepEqual(statistics('2026-12-08'), { solved: 6, best: 75, longest: 3 });

const keys = (o, path = '') =>
  Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v, `${path}${k}.`) : [`${path}${k}:${typeof v}`],
  );
const all = Object.entries(languages);
for (const [code, t] of all) {
  assert.deepEqual(keys(t).sort(), keys(languages.de).sort(), `${code} has the same texts`);
  assert.deepEqual(Object.keys(t.wishes).sort(), [...TYPES].sort());
  assert.deepEqual(Object.keys(t.objects).sort(), [...OBJECTS].sort());
  for (const p of PEOPLE) assert.ok(t.names[p] && t.jobs[p]);
  for (const type of TYPES) assert.equal(t.jokes[type].length, 3, `${code} ${type}`);
  for (let i = 0; i < DAYS; i++)
    for (const w of puzzleOf(addDays(FIRST_DAY, i)).wishes) {
      const text = t.wishes[w.type](
        involved(w).map((p) => t.names[p]),
        w,
      );
      assert.ok(!/undefined|NaN/.test(text), text);
      for (const p of involved(w).slice(1)) assert.ok(text.includes(t.names[p]), text);
    }
}
console.log(`${DAYS} puzzles and ${all.length} languages are fine.`);
