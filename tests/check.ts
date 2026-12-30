/* Checks every puzzle of a year and all texts, without a browser. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { desk, person } from '../src/art.ts';
import {
  HIGHLIGHT,
  KINDS,
  entryHtml,
  highlights,
  newer,
  parseChangelog,
  unread,
  type Version,
} from '../src/changelog.ts';
import { TEXTS, addedEntries, hasReason, reminder } from '../scripts/check-website-texts.ts';
import { jokeOf, languages, preferredLanguage, type Texts } from '../src/lang/index.ts';
import {
  FIRST_DAY,
  LEVELS,
  addDays,
  freeId,
  freePuzzle,
  isDay,
  localDay,
  numberOf,
  parseFree,
  puzzleOf,
  weekday,
  type BasicPuzzle,
  type Level,
} from '../src/puzzle.ts';
import { random } from '../src/random.ts';
import { nextStep, openWish, type Notes } from '../src/hints.ts';
import { momentOf, newNeighbour, speakerOf } from '../src/remarks.ts';
import {
  EDITIONS,
  OBJECTS,
  PEOPLE,
  TYPES,
  adjacent,
  allWishes,
  fulfilled,
  involved,
  type Edition,
  type Person,
  type Plan,
  type Seats,
  type Wish,
  type WishType,
} from '../src/rules.ts';
import { ACHIEVEMENTS, achievements, earned } from '../src/achievements.ts';
import { dayKey, load, loadGame, save, savedIds, type Game } from '../src/store.ts';
import { statistics } from '../src/calendar.ts';
import { difficulty, openDifficulty, solutions } from '../src/solver.ts';
import { merge, readCode, writeCode } from '../src/transfer.ts';
import { STEPS, TUTORIAL, lessonOf } from '../src/tutorial.ts';
import { sceneOf } from '../src/windows.ts';

const DAYS = 366;
const DAYS_WITH_HINTS = 56;
const FREE_PER_LEVEL = 50;

/* Fingerprints of all puzzles checked here, per edition. If one of them changes, players lose their
   saved games and shared links lead to other puzzles. Never adapt the fingerprint of a published
   edition, add a new edition in src/rules.ts instead. */
const FINGERPRINTS: Record<number, string> = {
  1: 'cb43f62efc75c3a81ad4157a9af3cb4c03ae4c159ae4b4b915ee14d704af2f7f',
  2: '1354e1c307e3058ae9fd055ae27427b38cd739af230324b668564a39e98f1a3b',
  3: '7442545b9afd75ae809e88c7e8cc3d108564f25907e79a433a689fe92d1a5107',
  4: 'a9bc49549a6364872bfa02f520c7864d4a1bb4944e62c9102fc73369e57d755f',
};
const hashes = EDITIONS.map(() => createHash('sha256'));

/* Tries every seating without any shortcut, as an independent check of the solver. */
function count(puzzle: BasicPuzzle) {
  const desks = puzzle.room.cells.flatMap((c, i) => (c === 'desk' ? [i] : []));
  const open = puzzle.open ? 1 : 0;
  let n = 0;
  const go = (i: number, seats: Seats, free: number[]) => {
    if (i === puzzle.staff.length) {
      if (puzzle.wishes.filter((w) => !fulfilled(w, seats, puzzle.room)).length <= open) n++;
      return;
    }
    for (const d of free)
      go(
        i + 1,
        { ...seats, [puzzle.staff[i]!]: d },
        free.filter((x) => x !== d),
      );
  };
  go(0, {}, desks);
  return n;
}

/* Every seating of a room, without any wish. */
function seatings(people: Person[], desks: number[]): Seats[] {
  const [who, ...rest] = people;
  if (!who) return [{}];
  return desks.flatMap((d) =>
    seatings(
      rest,
      desks.filter((x) => x !== d),
    ).map((s) => ({ ...s, [who]: d })),
  );
}

/* Follows the hints from an empty plan to the end. In smaller rooms it also tries every seating, to
   see that each step really follows from exactly what the hint says. */
function followHints(p: BasicPuzzle, day: string) {
  const sure: Person[] = [];
  const notes: Notes = {};
  let openShown = false;
  const desks = p.room.cells.flatMap((c, i) => (c === 'desk' ? [i] : []));
  const every = p.staff.length < 8 ? seatings(p.staff, desks) : [];
  for (let n = 0; ; n++) {
    assert.ok(n < 30, `${day}: hints come to an end`);
    const step = nextStep(p, sure, notes, openShown);
    if (!step) break;
    const { who, wishes, seated, noted } = step;
    const agree = every.filter(
      (s) =>
        wishes.every((i) => fulfilled(p.wishes[i]!, s, p.room)) &&
        seated.every((x) => s[x] === p.seats[x]) &&
        noted.every((x) => notes[x]!.includes(s[x]!)),
    );
    if (!who) {
      assert.ok(p.open && !openShown && wishes.includes(openWish(p)), `${day}: open wish`);
      assert.equal(agree.length, 0, `${day}: the wishes contradict each other`);
      openShown = true;
      continue;
    }
    assert.ok(!wishes.includes(openWish(p)), `${day}: the open wish proves nothing`);
    assert.ok(step.desks.includes(p.seats[who]!), `${day}: ${who} can sit at the right desk`);
    assert.ok(
      agree.every((s) => step.desks.includes(s[who]!)),
      `${day}: no other desk for ${who}`,
    );
    if (step.desks.length === 1) sure.push(who);
    else {
      assert.ok(!notes[who] || step.desks.length < notes[who]!.length, `${day}: something new`);
      notes[who] = step.desks;
    }
  }
  assert.deepEqual([...sure].sort(), [...p.staff].sort(), `${day}: hints solve the puzzle`);
}

/* day: names the puzzle in messages */
function checkPuzzle(p: BasicPuzzle, plan: Plan, day: string) {
  const open = plan.open ? 1 : 0;
  assert.equal(p.staff.length, plan.people);
  assert.ok(p.staff.includes('kevin'), `${day}: Kevin is there`);
  const found = solutions(p.staff, p.room, p.wishes, open);
  assert.equal(found.length, 1, `${day}: exactly one solution`);
  assert.equal(found[0]!.broken, open, `${day}: open wishes`);
  assert.deepEqual({ ...found[0]!.seats }, p.seats, `${day}: the stored solution`);
  if (plan.level && !open) assert.equal(difficulty(p.staff, p.room, p.wishes), plan.level, day);
  if (plan.level && open) {
    const [least, most] = plan.conflict!;
    const { conflict, level } = openDifficulty(p.staff, p.room, p.wishes, most);
    assert.ok(conflict && conflict >= least && conflict <= most, `${day}: finding the open wish`);
    assert.equal(level, plan.level, `${day}: after finding the open wish`);
  }
  for (const who of p.staff)
    assert.ok(
      p.wishes.some((w) => w.who === who),
      `${day}: ${who} has a wish`,
    );
  assert.deepEqual(
    p.staff,
    PEOPLE.filter((x) => p.staff.includes(x)),
    `${day}: order gives nothing away`,
  );
}

/* Only the meeting room fills two cells, and those are side by side. */
function checkRoom({ room, wishes }: BasicPuzzle, edition: Edition, day: string) {
  const { cols, cells } = room;
  const meeting = cells.flatMap((c, i) => (c === 'meeting' ? [i] : []));
  for (const { who } of wishes) assert.ok(edition.people.includes(who), `${day}: ${who}`);
  for (const w of wishes) assert.ok(edition.types.includes(w.type), `${day}: ${w.type}`);
  if (!edition.rooms) assert.ok(!meeting.length && cells.length === 3 * cols, `${day}: old room`);
  if (!meeting.length) return;
  assert.equal(meeting.length, 2, `${day}: one meeting room`);
  assert.equal(meeting[1], meeting[0]! + 1, `${day}: side by side`);
  assert.ok(meeting[1]! % cols, `${day}: in one row`);
}

const used = EDITIONS.map(() => new Set<WishType>());
const rooms = new Set<string>();
const present = EDITIONS.map(() => new Set<Person>());
const year: BasicPuzzle[] = [];
for (let i = 0; i < DAYS; i++) {
  const day = addDays(FIRST_DAY, i);
  const p = puzzleOf(day);
  year.push(p);
  const edition = day < '2027-01-01' ? 0 : day < '2027-01-04' ? 1 : day < '2027-01-11' ? 2 : 3;
  assert.equal(p.number, i + 1);
  checkPuzzle(p, EDITIONS[edition]!.week[weekday(day)]!, day);
  checkRoom(p, EDITIONS[edition]!, day);
  hashes[edition]!.update(JSON.stringify(p));
  /* The fingerprints of editions 2 and 3 are older than the edition after them and go on to the end
     of the year. */
  for (const older of [1, 2])
    if (older < edition) hashes[older]!.update(JSON.stringify(puzzleOf(day, EDITIONS[older])));
  rooms.add(`${p.room.cells.length / p.room.cols} rows`);
  if (p.room.cells.includes('meeting')) rooms.add('meeting');
  if (i < DAYS_WITH_HINTS) followHints(p, day);
  if (i < 14 && p.staff.length < 8) assert.equal(count(p), 1, `${day}: full search`);
  for (const w of p.wishes) used[edition]!.add(w.type);
  for (const who of p.staff) present[edition]!.add(who);
}
assert.deepEqual([...rooms].sort(), ['3 rows', '4 rows', 'meeting'], 'every kind of room appears');
for (const edition of EDITIONS)
  for (const level of Object.keys(LEVELS) as Level[])
    for (let n = 1; n <= FREE_PER_LEVEL; n++) {
      const p = freePuzzle(level, n, edition.number);
      const day = { easy: 0, medium: 3, hard: 5, open: 6 }[level];
      checkPuzzle(p, edition.week[day]!, p.id);
      checkRoom(p, edition, p.id);
      hashes[edition.number - 1]!.update(JSON.stringify(p));
      if (n <= 5) followHints(p, p.id);
      assert.deepEqual(parseFree(p.id), { level, number: n, edition: edition.number });
    }
assert.equal(freeId('easy', 1, 1), 'free-easy-1', 'old links keep working');
assert.equal(freePuzzle('easy', 1).id, 'free4-easy-1');
hashes.forEach((hash, i) =>
  assert.equal(hash.digest('hex'), FINGERPRINTS[i + 1], `puzzles of edition ${i + 1} changed`),
);
for (const id of [
  '',
  '2026-12-28',
  'free-easy-0',
  'free-easy-1x',
  'free-nobody-1',
  'free-easy',
  'free1-easy-1',
  'free9-easy-1',
])
  assert.equal(parseFree(id), null, `${id} is no free puzzle`);

assert.deepEqual([...used.at(-1)!].sort(), [...TYPES].sort(), 'every kind of wish appears');
assert.deepEqual([...present.at(-1)!].sort(), [...PEOPLE].sort(), 'everyone appears');
assert.deepEqual(puzzleOf('2026-12-28'), puzzleOf('2026-12-28'));
assert.equal(weekday('2026-12-28'), 0);
for (const day of ['2026-12-28', '2028-02-29']) assert.ok(isDay(day), day);
for (const day of ['2026-02-29', '2026-12-32', '2026-00-10', '2026-99-99', 'free'])
  assert.ok(!isDay(day), day);
assert.equal(numberOf('2027-01-01'), 32);
assert.equal(localDay(new Date(2026, 0, 5, 23, 59)), '2026-01-05');

/* Days 1 to 3 and 6 to 7 on time, day 4 later, day 5 only started. The fastest ones used hints. */
assert.deepEqual(statistics('2026-12-08'), { solved: 0, best: undefined, longest: 0 });
const won = (seconds: number, onTime = true, fixed: Person[] = []): Partial<Game> => ({
  won: true,
  seconds,
  onTime,
  fixed,
});
const games = [won(90), won(20, true, ['kevin']), won(75), won(80, false)];
games.push({ won: false, seconds: 5, fixed: [] }, won(300), { ...won(30), hints: 1 });
games.forEach((game, i) => save(dayKey(addDays(FIRST_DAY, i)), game));
/* Free puzzles do not count. */
save(dayKey(freeId('easy', 1)), won(10));
assert.deepEqual(statistics('2026-12-08'), { solved: 6, best: 75, longest: 3 });

/* The achievements, from no game at all to one solved day after the other. The days above are cleared
   first. Only days with a wish that stays open, or Saturdays, count for the achievements of those. */
const clear = () => {
  for (let i = 0; i < 200; i++) save(dayKey(addDays(FIRST_DAY, i)), undefined);
};
const haveOn = (today: string) =>
  Object.fromEntries(achievements(today).map(({ id, have }) => [id, have]));
/* The saves of so many days from the first one on */
const play = (days: number, game: Partial<Game>) => {
  clear();
  for (let i = 0; i < days; i++) save(dayKey(addDays(FIRST_DAY, i)), game);
  return haveOn(addDays(FIRST_DAY, days - 1));
};
const perfect: Partial<Game> = { ...won(100), hints: 0, results: [[true]] };
clear();
assert.deepEqual(earned('2026-12-31'), [], 'free puzzles bring no achievements');
assert.deepEqual(play(1, { ...perfect, won: false, onTime: false }).first, 0, 'only solved days');
{
  const week = play(7, perfect);
  assert.deepEqual(
    [week.first, week.regular, week.streak, week.noHints, week.firstTry, week.fast, week.saturday],
    [1, 7, 7, 7, 7, 1, 1],
  );
  /* 2 and 6 December 2026 are a Wednesday and a Sunday. */
  assert.equal(week.open, 2);
  assert.deepEqual([week.nearlyAlone, week.crowd], [1, 1]);
  /* A gap ends both rows, a day solved later only the one of days in a row on time. */
  save(dayKey('2026-12-04'), { ...perfect, onTime: false });
  assert.deepEqual([haveOn('2026-12-07').streak, haveOn('2026-12-07').noHints], [3, 7]);
  save(dayKey('2026-12-04'), undefined);
  assert.deepEqual([haveOn('2026-12-07').streak, haveOn('2026-12-07').noHints], [3, 3]);
}
{
  const helped = play(7, { ...perfect, hints: 1, results: [[false], [true]] });
  assert.deepEqual(
    [helped.noHints, helped.firstTry, helped.fast, helped.saturday, helped.streak],
    [0, 0, 0, 0, 7],
  );
  /* Older saves only know the people placed by hints. */
  assert.equal(play(7, won(100, true, ['kevin'])).noHints, 0);
  assert.equal(play(1, { ...perfect, seconds: 180 }).fast, 0);
  assert.equal(play(1, { ...perfect, seconds: 179 }).fast, 1);
}
/* A day with exactly so many people next to Kevin, checked against the puzzle itself */
for (const [day, id] of [
  ['2026-12-03', 'nearlyAlone'],
  ['2026-12-05', 'crowd'],
] as const) {
  clear();
  save(dayKey(day), perfect);
  const { staff, seats, room } = puzzleOf(day);
  const n = staff.filter((p) => adjacent(seats[p]!, seats.kevin!, room.cols)).length;
  assert.ok(id === 'crowd' ? n >= 3 : n === 1, day);
  const have = haveOn('2026-12-31');
  assert.deepEqual([have.nearlyAlone, have.crowd], id === 'crowd' ? [0, 1] : [1, 0], day);
  assert.equal(have.everyone, staff.length, 'without the seats, everyone comes from the puzzle');
}
/* Everything can be earned, and nothing goes away again. */
play(100, perfect);
let before = 0;
for (let i = 0; i < 100; i++) {
  const now = earned(addDays(FIRST_DAY, i)).length;
  assert.ok(now >= before);
  before = now;
}
assert.equal(before, ACHIEVEMENTS.length);
clear();

/* Taking the progress along, see transfer.ts. Without a browser, saves are only kept in memory. */
{
  const clear = () => savedIds().forEach((id) => save(dayKey(id), null));
  const receive = async (code: string) => {
    const progress = await readCode(code);
    assert.ok(progress, 'a complete code can be read');
    return merge(progress);
  };
  const [first, second, third, free] = [
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    freeId('hard', 7),
  ] as const;
  clear();
  assert.equal(await writeCode(), '', 'nothing to take along');
  save(dayKey(first), {
    ...won(90),
    results: [
      [true, false],
      [true, true],
    ],
  });
  const started = { seats: { kevin: 3, gisela: 1 }, fixed: ['gisela'], ticks: [2], hints: 2 };
  save(dayKey(second), { ...started, notes: { kevin: [3, 4] }, openShown: true, seconds: 44 });
  save(dayKey(third), { seats: {}, seconds: 5, results: [] });
  save(dayKey(free), won(200, false));
  save('free', { hard: 7 });
  save('style', 'clay');
  save('theme', 'dark');
  const code = await writeCode();
  assert.match(code, /^KEVIN1-[A-Za-z0-9+/]+$/);

  /* An empty device gets everything, except what was only looked at. */
  clear();
  save('free', { easy: 3, hard: 2 });
  save('style', null);
  save('theme', 'light');
  assert.equal(await receive(` ${code.slice(0, 30)}\n${code.slice(30)} `), 3);
  assert.deepEqual(loadGame(first), {
    won: true,
    onTime: true,
    seconds: 90,
    results: [
      [true, false],
      [true, true],
    ],
  });
  assert.deepEqual(loadGame(second), {
    ...started,
    notes: { kevin: [3, 4] },
    openShown: true,
    seconds: 44,
    results: [],
  });
  assert.equal(loadGame(third), undefined);
  assert.deepEqual(load('free'), { easy: 3, hard: 7 });
  assert.equal(load('style'), 'clay', 'nothing was chosen here');
  assert.equal(load('theme'), 'light', 'the choice made here stays');
  assert.equal(await receive(code), 0, 'the second time there is nothing new');

  /* Both devices have progress: the better one counts, whichever way the code goes. */
  const both: [better: Partial<Game>, worse: Partial<Game>][] = [
    [won(300, false), { seats: { kevin: 1 } }],
    [won(300), won(20, false)],
    [won(300), { ...won(20), hints: 1 }],
    [won(20), won(300)],
    [{ seats: { kevin: 1, gisela: 2 } }, { seats: { kevin: 1 }, seconds: 900 }],
  ];
  for (const [better, worse] of both)
    for (const [there, here] of [
      [better, worse],
      [worse, better],
    ] as const) {
      clear();
      save(dayKey(first), there);
      const other = await writeCode();
      save(dayKey(first), here);
      assert.equal(await receive(other), here === worse ? 1 : 0);
      const { seats, seconds, won, hints } = { ...loadGame(first) };
      assert.deepEqual(
        [seats && Object.keys(seats).length, seconds, won, hints],
        [
          better.seats && Object.keys(better.seats).length,
          better.seconds,
          better.won,
          better.hints,
        ],
      );
    }

  /* Codes that are cut off, changed or none at all */
  const other = code[40] === 'A' ? 'B' : 'A';
  for (const wrong of ['', 'KEVIN1-', 'Kevin', code.slice(7), code.slice(0, -6)])
    assert.equal(await readCode(wrong), null, wrong);
  assert.equal(await readCode(code.slice(0, 40) + other + code.slice(41)), null);

  /* Nobody can smuggle in anything else with a code. */
  const forge = (data: unknown) => `KEVIN1-${deflateSync(JSON.stringify(data)).toString('base64')}`;
  clear();
  const evil = '<img src=x>';
  assert.equal(
    await receive(
      forge({
        games: {
          [first]: { won: true, hints: evil, seconds: -1, results: [evil], seats: { kevin: 0 } },
          [second]: { seats: { kevin: evil, nobody: 1, gisela: 2, yusuf: 2 }, fixed: ['kevin'] },
          '2026-02-30': won(1),
          '2020-01-01': won(1),
          [evil]: won(1),
          'free-nobody-1': won(1),
        },
        free: { easy: evil, hard: -1, nobody: 3 },
        settings: { theme: evil, style: 'constructor', seenVersion: '9.9.9' },
      }),
    ),
    2,
  );
  assert.deepEqual(savedIds().filter(loadGame), [first, second]);
  assert.deepEqual(loadGame(first), { won: true, results: [] });
  /* Saves without a number of hints count the people placed by one. */
  assert.deepEqual(loadGame(second), { seats: { gisela: 2 }, hints: 1, results: [] });
  assert.deepEqual(load('free'), { easy: 3, hard: 7 });
  assert.equal(load('seenVersion'), undefined);
  for (const data of [null, 3, [], { games: [1, null] }])
    assert.equal(await receive(forge(data)), 0);

  /* A whole year still fits into a message. */
  clear();
  const rnd = random('a year of puzzles');
  year.forEach(({ id, wishes, seats }) => {
    const attempts = Array.from({ length: 1 + rnd.int(3) }, (_, i) =>
      wishes.map(() => !i || rnd.int(4) > 0),
    ).reverse();
    save(dayKey(id), {
      ...won(100 + rnd.int(900), rnd.int(7) > 0),
      seats,
      hints: rnd.int(3) ? 0 : 1 + rnd.int(5),
      results: attempts,
    });
  });
  const length = (await writeCode()).length;
  assert.ok(length < 6000, `the code of a year has ${length} characters`);
  clear();
  save('theme', null);
  save('style', null);
}

/* The view out of the windows */
const scene = (day: string, time: string) => sceneOf(day, day, new Date(`${day}T${time}`));
for (const [day, season] of [
  ['2026-12-01', 'winter'],
  ['2027-02-28', 'winter'],
  ['2027-03-01', 'spring'],
  ['2027-06-01', 'summer'],
  ['2027-11-30', 'autumn'],
] as const)
  assert.equal(scene(day, '12:00').season, season, day);
for (const [time, light] of [
  ['03:00', 'night'],
  ['08:00', 'dawn'],
  ['12:00', 'day'],
  ['16:30', 'dusk'],
  ['19:00', 'night'],
] as const)
  assert.equal(scene('2026-12-28', time).light, light, time);
assert.equal(scene('2027-07-01', '19:00').light, 'day');
assert.ok(scene('2027-01-06', '12:00').fairyLights && !scene('2027-01-07', '12:00').fairyLights);
for (let i = 0; i < DAYS; i++) {
  const { season, weather } = scene(addDays(FIRST_DAY, i), '12:00');
  assert.ok(weather !== 'snow' || season === 'winter', 'snow only in winter');
}

/* The introduction: one solution, no wish is there for nothing, and every step proves its desk. */
{
  const { staff, room, wishes, seats } = TUTORIAL;
  assert.equal(count(TUTORIAL), 1, 'the introduction has exactly one solution');
  assert.ok(wishes.every((w) => fulfilled(w, seats, room)));
  const every = seatings(staff, [0, 1, 3]);
  const placed: Seats = {};
  STEPS.forEach((step, i) => {
    assert.deepEqual(lessonOf(placed), { ...step, number: i + 1, wrong: false });
    const { who } = step;
    if (!who) return;
    const agree = every.filter(
      (s) =>
        step.wishes.every((w) => fulfilled(wishes[w]!, s, room)) &&
        (Object.keys(placed) as Person[]).every((p) => s[p] === placed[p]),
    );
    assert.ok(agree.length && agree.every((s) => s[who] === seats[who]), step.id);
    placed[who] = seats[who];
  });
  assert.ok(lessonOf({ kevin: 0 }).wrong);
}

const keys = (o: object, path = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v, `${path}${k}.`) : [`${path}${k}:${typeof v}`],
  );
/* Everyone has jokes for every kind of wish, and none of them could be mistaken for a clue. */
function checkJokes({ jokes, names, objects }: Texts, code: string) {
  const about = TYPES.filter((type) =>
    allWishes(PEOPLE, { cells: [] }).some((w) => w.type === type && w.other),
  );
  type Lines = Partial<Record<WishType, string[]>>;
  const groups: [group: string, lines: Lines, types: WishType[], n: number][] = [
    ['any', jokes.any, TYPES, 3],
    ['aboutKevin', jokes.aboutKevin, about, 3],
    ...PEOPLE.map((p): (typeof groups)[number] => [p, jokes.own[p], TYPES, p === 'kevin' ? 3 : 2]),
  ];
  assert.deepEqual(Object.keys(jokes.own).sort(), [...PEOPLE].sort());
  const own: string[] = [];
  const checkLine = (group: string, line: string) => {
    assert.ok(line.length <= 70 && !/[<>&]/.test(line), `${code}: ${line}`);
    const words = line.toLowerCase().split(/[^\p{L}]+/u);
    for (const clue of Object.values({ ...names, ...objects }))
      assert.ok(
        (group === 'aboutKevin' && clue === names.kevin) || !words.includes(clue.toLowerCase()),
        `${code}: ${line}`,
      );
    if (group !== 'any') own.push(line);
  };
  for (const [group, lines, types, n] of groups) {
    assert.deepEqual(Object.keys(lines).sort(), [...types].sort(), `${code} ${group}`);
    for (const type of types) {
      assert.equal(lines[type]!.length, n, `${code} ${group} ${type}`);
      for (const line of lines[type]!) checkLine(group, line);
    }
  }
  assert.deepEqual(Object.keys(jokes.moments).sort(), [...PEOPLE].sort());
  for (const p of PEOPLE) {
    const { monday, friday, solved, nextToKevin } = jokes.moments[p];
    assert.equal(solved.length, 2, `${code} ${p}`);
    for (const line of [monday, friday, ...solved, nextToKevin]) checkLine(p, line);
  }
  assert.equal(new Set(own).size, own.length, `${code}: no joke twice`);
}

assert.equal(
  new Set([undefined, ...PEOPLE].map((who) => desk(who))).size,
  PEOPLE.length + 1,
  'own desks',
);
assert.equal(new Set(PEOPLE.map((who) => person(who))).size, PEOPLE.length, 'own faces');

for (const [tags, code] of [
  [['de-AT', 'en'], 'de'],
  [['en-GB', 'de'], 'en'],
  [['fr-FR', 'fr', 'de-DE', 'en'], 'de'],
  [['fr', 'it'], 'en'],
  [[], 'en'],
] as const)
  assert.equal(preferredLanguage(tags), code, `language for ${tags}`);

const all = Object.entries(languages);
for (const [code, t] of all) {
  assert.deepEqual(keys(t).sort(), keys(languages.de).sort(), `${code} has the same texts`);
  assert.deepEqual(Object.keys(t.wishes).sort(), [...TYPES].sort());
  assert.deepEqual(Object.keys(t.objects).sort(), [...OBJECTS].sort());
  assert.deepEqual(Object.keys(t.levels), Object.keys(LEVELS));
  for (const p of PEOPLE) assert.ok(t.names[p] && t.jobs[p]);
  /* Notes at a desk only show the first two letters. */
  assert.equal(new Set(PEOPLE.map((p) => t.names[p].slice(0, 2))).size, PEOPLE.length);
  checkJokes(t, code);
  for (const p of year)
    for (const w of p.wishes) {
      const write: (names: string[], w: Wish) => string = t.wishes[w.type];
      const text = write(
        involved(w).map((p) => t.names[p]),
        w,
      );
      assert.ok(!/undefined|NaN/.test(text), text);
      assert.ok(jokeOf(t, w), `${code} ${w.who} ${w.type}`);
      for (const p of involved(w).slice(1)) assert.ok(text.includes(t.names[p]), text);
    }
}
/* Who says something when, see remarks.ts. The room: three desks side by side, three behind them. */
assert.deepEqual(['2026-12-28', '2026-12-29', '2027-01-01', '2027-01-03'].map(momentOf), [
  'monday',
  null,
  'friday',
  null,
]);
const small = {
  room: { cols: 3, cells: Array(6).fill('desk') },
  staff: ['kevin', 'gisela', 'yusuf'] as Person[],
  wishes: [{ type: 'next', who: 'yusuf', other: 'kevin', line: 0 }] as (Wish & { line: number })[],
};
for (const [before, after, who] of [
  [{ kevin: 0 }, { kevin: 0, gisela: 1 }, 'gisela'],
  /* Diagonal is not next to him. */
  [{ kevin: 0 }, { kevin: 0, gisela: 4 }, null],
  [{ gisela: 1 }, { gisela: 1, kevin: 0 }, 'kevin'],
  /* Yusuf asked for it. */
  [{ kevin: 0 }, { kevin: 0, yusuf: 1 }, null],
  /* Gisela already sat there. */
  [{ kevin: 0, gisela: 1 }, { kevin: 0, gisela: 1, yusuf: 5 }, null],
  [{ kevin: 0, gisela: 1 }, { gisela: 1 }, null],
] as [Seats, Seats, Person | null][])
  assert.equal(newNeighbour(small, before, after), who, JSON.stringify(after));
const spoken = Array.from({ length: 6 }, (_, number) => speakerOf({ ...small, number }, undefined));
assert.equal(new Set(spoken.map(({ who, line }) => who + line)).size, 6, 'everyone gets a turn');
for (let number = 0; number < 6; number++)
  assert.notEqual(speakerOf({ ...small, number }, 'gisela').who, 'gisela', 'nobody who sulks');

/* The changelogs, which the game shows. Every line has to be one that the game understands. */
const readChangelog = (file: string) =>
  readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
function checkChangelog(file: string, names: string[]) {
  const text = readChangelog(file);
  const lines = text.slice(text.indexOf('\n## ')).split('\n').filter(Boolean);
  for (const [i, line] of lines.entries()) {
    /* Only in the English file, directly below a heading */
    if (line === HIGHLIGHT && names.includes('Added') && lines[i - 1]!.startsWith('## ')) continue;
    if (line.startsWith('## '))
      assert.match(
        line,
        /^## \[\d+\.\d+\.\d+\] - \d{4}-\d\d-\d\d \d\d:\d\d UTC - \S.*$/,
        `${file}: a heading looks like "## [0.1.3] - 2026-12-28 14:05 UTC - Title"`,
      );
    else assert.ok(names.includes(line.slice(4)) || /^- \S/.test(line), `${file}: ${line}`);
  }
  const versions = parseChangelog(text);
  assert.equal(versions.length, text.match(/^## /gm)!.length, file);
  assert.equal(versions.at(-1)!.version, '0.1.0', file);
  /* A little tolerance for clocks. Whoever writes local time instead of UTC is noticed here. */
  let later = Date.now() + 5 * 60_000;
  versions.forEach(({ version, time, groups }, i) => {
    const at = Date.parse(time);
    assert.ok(at <= later, `${file}: ${version} is later than the version above it, or than now`);
    later = at;
    const order = groups.map(({ kind }) => names.findIndex((name) => KINDS[name] === kind));
    assert.ok(
      order.length && order.every((n, j) => !j || n > order[j - 1]!),
      `${file}: ${version}`,
    );
    assert.ok(
      groups.every(({ entries }) => entries.length),
      `${file}: ${version} has an empty group`,
    );
    const older = versions[i + 1];
    if (!older) return;
    const [major, minor, patch] = older.version.split('.').map(Number) as [number, number, number];
    const next = [`${major}.${minor}.${patch + 1}`, `${major}.${minor + 1}.0`, `${major + 1}.0.0`];
    assert.ok(next.includes(version), `${file}: ${version} does not follow ${older.version}`);
  });
  return versions;
}
/* One line per version, so that a difference is easy to find */
const outline = (versions: Version[]) =>
  versions.map(
    ({ version, time, groups }) =>
      `${version} ${time} ${groups.map((g) => `${g.kind}: ${g.entries.length}`).join(', ')}`,
  );
const versions = checkChangelog('CHANGELOG.md', ['Added', 'Changed', 'Fixed']);
assert.deepEqual(
  outline(checkChangelog('CHANGELOG.de.md', ['Neu', 'Geändert', 'Behoben'])),
  outline(versions),
  'both changelogs have the same versions, times, groups and numbers of entries',
);
assert.ok(!/\(\[#\d/.test(readChangelog('CHANGELOG.de.md')), 'links only in the English changelog');

/* What softcapgames.com shows: the marked versions, in both languages */
const shown = highlights(readChangelog('CHANGELOG.md'), readChangelog('CHANGELOG.de.md'));
assert.ok(shown.length > 0 && shown.length <= 3);
assert.deepEqual(
  shown.map(({ time }) => time),
  highlights(readChangelog('CHANGELOG.md'), readChangelog('CHANGELOG.md')).map(({ time }) => time),
);
const release = (n: number, mark = '') =>
  `## [0.1.${n}] - 2026-12-24 09:3${n} UTC - V${n}\n${mark}\n### Added\n\n- **A** [b](c) ${n}\n\n`;
const marked = `# Changelog\n\n${release(3)}${release(2, `\n${HIGHLIGHT}\n`)}${release(1)}`;
assert.deepEqual(highlights(marked, marked), [
  { time: '2026-12-24T09:32Z', title: 'V2', text: 'A b 2' },
]);

/* The reminder of the texts for softcapgames.com in pull requests */
const oldLog = release(1);
const newLog = release(2) + oldLog;
const change = { before: oldLog, after: newLog, textsChanged: false, description: '' };
const because = 'Website texts: not affected, because';
assert.ok(
  readFileSync(new URL(`../${TEXTS}`, import.meta.url), 'utf8'),
  'the texts are still there',
);
assert.deepEqual(addedEntries(oldLog, newLog), ['0.1.2: **A** [b](c) 2']);
assert.deepEqual(
  addedEntries(oldLog, oldLog.replace('- **A**', '- Another\n- **A**')),
  ['0.1.1: Another'],
  'a further entry in an old version',
);
for (const [name, after] of Object.entries({
  'no change': oldLog,
  'better words': oldLog.replace('**A**', 'Better'),
  'only fixed': release(2).replace('Added', 'Fixed') + oldLog,
  'only changed': release(2).replace('Added', 'Changed') + oldLog,
  'an entry less': '',
}))
  assert.equal(reminder({ ...change, after }), undefined, name);
assert.equal(reminder({ ...change, textsChanged: true }), undefined);
const reason = `${because} they do not mention notes.`;
assert.equal(reminder({ ...change, description: `What it does\r\n\r\n${reason}\r\n` }), undefined);
const missing = reminder(change);
for (const part of ['0.1.2: **A** [b](c) 2', TEXTS, `\n${because} <reason>`])
  assert.ok(missing?.includes(part), part);
for (const description of [
  because,
  `${because} <reason>`,
  `${because} <Grund>.`,
  `${because} ...`,
  `${because} none`,
  `${because}\nthey do not mention notes`,
  `<!-- ${reason} -->`,
  `<!--\n${reason}\n-->`,
  `<!--\n${reason}`,
  `In the text: ${reason}`,
  `> ${reason}`,
  missing!,
])
  assert.ok(!hasReason(description) && reminder({ ...change, description }), description);

const [sample] = parseChangelog(
  '# Changelog\n\n## [0.1.1] - 2026-12-24 09:30 UTC - A & <i>b</i>\n\n### Fixed\n\n' +
    '- **New** <img src=x onerror="alert(1)"> `code` [link](javascript:alert(1)). ([#1](https://example.org/1))\n',
);
assert.ok(sample);
assert.equal(sample.time, '2026-12-24T09:30Z');
assert.equal(entryHtml(sample.title), 'A &amp; &lt;i&gt;b&lt;/i&gt;');
assert.ok(!sample.groups[0]!.entries[0]!.includes('#1'), 'no link to the pull request');
const html = entryHtml(sample.groups[0]!.entries[0]!);
assert.deepEqual(html.match(/<[^>]*>/g), ['<b>', '</b>'], html);
assert.ok(!html.includes('javascript'), html);

assert.ok(newer('0.1.10', '0.1.9') && newer('0.2.0', '0.1.99') && newer('1.0.0', '0.9.9'));
assert.ok(!newer('0.1.9', '0.1.10') && !newer('0.1.9', '0.1.9'));
save('seenVersion', '0.1.0');
assert.equal(unread(versions).length, versions.length - 1);
save('seenVersion', versions[0]!.version);
assert.equal(unread(versions).length, 0);

console.log(`${DAYS} puzzles and ${all.length} languages are fine.`);
