import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import './style.css';
import './room.css';
import './motion.css';
import english from '../CHANGELOG.md?raw';
import german from '../CHANGELOG.de.md?raw';
import { earned, showAchievements, type AchievementId } from './achievements.ts';
import { legalLinks, takeFromAddress } from './address.ts';
import { desk, objects, person, punch, type Mood } from './art.ts';
import { clock, showCalendar } from './calendar.ts';
import { markRead, parseChangelog, showChangelog, unread, type Version } from './changelog.ts';
import { isLanguage, jokeOf, languages, preferredLanguage, type Language } from './lang/index.ts';
import {
  FIRST_DAY,
  LEVELS,
  addDays,
  freeId,
  freePuzzle,
  isDay,
  localDay,
  parseFree,
  puzzleOf,
  weekday,
  type DailyPuzzle,
  type FreePuzzle,
  type Level,
} from './puzzle.ts';
import { nextStep, openWish, type Notes } from './hints.ts';
import { calmly, throwParty } from './motion.ts';
import {
  adjacent,
  fulfilled,
  involved,
  type Person,
  type Plan,
  type Seats,
  type Wish,
} from './rules.ts';
import { startServiceWorker } from './pwa.ts';
import { likesKevin, momentOf, newNeighbour, speakerOf } from './remarks.ts';
import { dayKey, isStarted, load, loadGame, save, type Game } from './store.ts';
import {
  DEFAULT,
  STYLES,
  THEMES,
  loadStyle,
  setTheme,
  wear,
  type Style,
  type StyleId,
} from './styles.ts';
import { merge, readCode, showTransfer, writeCode } from './transfer.ts';
import { STEPS, TUTORIAL, lessonOf, type Tutorial } from './tutorial.ts';
import { drawWindows, sceneOf } from './windows.ts';

/* The elements that are more than a plain HTMLElement */
interface Elements {
  calendar: HTMLDialogElement;
  changelog: HTMLDialogElement;
  check: HTMLButtonElement;
  copy: HTMLButtonElement;
  following: HTMLButtonElement;
  free: HTMLDialogElement;
  hint: HTMLButtonElement;
  manifest: HTMLLinkElement;
  note: HTMLButtonElement;
  'open-calendar': HTMLButtonElement;
  previous: HTMLButtonElement;
  reset: HTMLButtonElement;
  result: HTMLTextAreaElement;
  rules: HTMLDialogElement;
  styles: HTMLDialogElement;
  undo: HTMLButtonElement;
  welcome: HTMLDialogElement;
  won: HTMLDialogElement;
}
/* Only for elements that are in src/index.html or have just been drawn */
const $ = <Id extends string>(id: Id) =>
  document.getElementById(id) as Id extends keyof Elements ? Elements[Id] : HTMLElement;
/* The element around the target of an event that fits. In the page, all targets are elements. */
const closest = (e: Event, selector: string) =>
  (e.target as Element).closest?.<HTMLElement>(selector);
let today = localDay();

/* First of all, because the settings below may come with it */
const brought = await takeFromAddress();
const saved = load('language');
let language: Language = isLanguage(saved) ? saved : preferredLanguage(navigator.languages);
let t = languages[language];
setTheme(load('theme'));
/* The art style, see styles.ts */
let style = await loadStyle(load('style') ?? DEFAULT);
type Puzzle = DailyPuzzle | FreePuzzle | Tutorial;
let puzzle: Puzzle;
let game: Game;
/* Seats and own notes before each move, see `snapshot` */
let undo: string[] = [];
let selected: Person | null = null;
/* While this is on, a tap on a desk notes it for the selected person instead of seating them. */
let noting = false;
let broken: number[] = [];
let message = '';
/* Who comments on the last move, see remarks.ts */
let landed: Person | null = null;
/* The seats that were drawn last. Whoever sits elsewhere now drops onto the chair. */
let shown: Seats = {};
/* The achievements that the last solved puzzle brought */
let awarded: AchievementId[] = [];
/* True only while drawing the result of a check */
let checked = false;
/* Ends the party after a solved puzzle, null when there is none */
let endParty: (() => void) | null = null;

const fresh = (): Game => ({
  seats: {},
  fixed: [],
  ticks: [],
  hints: 0,
  clue: null,
  notes: {},
  marks: {},
  openShown: false,
  results: [],
  seconds: 0,
  won: false,
});
const persist = () => puzzle.tutorial || save(dayKey(puzzle.id), game);
const at = (cell: number) => puzzle.staff.find((p) => game.seats[p] === cell);
const right = (p: Person) => game.seats[p] === puzzle.seats[p];
const waiting = () => puzzle.staff.filter((p) => game.seats[p] === undefined);
const name = (p: Person) => t.names[p];
/* For notes at a desk. tests/check.ts makes sure that everyone has a different one. */
const shortName = (full: string) => full.slice(0, 2);

/* id: a day or the id of a free puzzle */
function open(id: string) {
  const free = parseFree(id);
  start(free ? freePuzzle(free.level, free.number, free.edition) : puzzleOf(id), loadGame(id));
}

function start(next: Puzzle, saved?: Partial<Game>) {
  endParty?.();
  endParty = null;
  puzzle = next;
  /* Older saves only know the people placed by hints. */
  game = { ...fresh(), hints: saved?.fixed?.length ?? 0, ...saved };
  /* Saves from another device do not know the seats of a solved puzzle, see transfer.ts. */
  if (game.won) game.seats = { ...puzzle.seats };
  undo = [];
  selected = null;
  noting = false;
  message = '';
  landed = null;
  awarded = [];
  broken = game.won ? unfulfilled() : [];
  shown = { ...game.seats };
  updateAddress();
  render();
}

/* --- Address --- */

const page = () => location.href.split(/[?#]/)[0]!;

/* A shared link ends with the day of its puzzle, such as #2026-12-28, or with a free one, such as
   #free-easy-12. */
function linkedDay() {
  const day = location.hash.slice(1);
  return /^\d{4}-\d\d-\d\d$/.test(day) && isDay(day) && day >= FIRST_DAY ? day : null;
}

/* Opens the free puzzle or the day of the link, or today without one. */
function openLink() {
  const id = location.hash.slice(1);
  if (parseFree(id)) return open(id);
  const day = linkedDay();
  const early = !!day && day > today;
  open(day && !early ? day : today < FIRST_DAY ? FIRST_DAY : today);
  /* In another time zone the day of a friend may not have begun yet. */
  if (early) {
    message = t.tooEarly(t.date(day));
    render();
  }
}

/* A reload stays on a past day or a free puzzle. Today has no day in its address, so that a tab
   or bookmark moves on with the days. */
function updateAddress() {
  /* The address keeps the puzzle that comes after the introduction. */
  if (puzzle.tutorial) return;
  const hash = puzzle.id === today ? '' : `#${puzzle.id}`;
  if (location.hash !== hash) history.replaceState(null, '', page() + hash);
}

/* --- Introduction --- */

function closeDialogs() {
  for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) dialog.close();
}

function startTutorial() {
  closeDialogs();
  persist();
  start(TUTORIAL);
}

function lessonText() {
  const { id, wrong } = lessonOf(game.seats);
  /* Nothing can be wrong in the last step. */
  const texts: { text: string; wrong?: string } = t.tutorial.steps[id];
  return texts[wrong ? 'wrong' : 'text'];
}

/* The wishes that a hint or the introduction points to */
const pointedAt = () =>
  puzzle.tutorial ? (game.won ? [] : lessonOf(game.seats).wishes) : (clue()?.wishes ?? []);

/* --- Free play --- */

/* Remembers the last number of each level. Puzzles from a link do not count until you go on from there. */
/* The last numbers. Anything that is no object is as good as nothing saved. */
function loadFree(): Partial<Record<Level, number>> | undefined {
  const free = load('free');
  return typeof free === 'object' && free !== null ? free : undefined;
}

function openFree(level: Level, number: number) {
  save('free', { ...loadFree(), [level]: number });
  open(freeId(level, number));
}

/* The last puzzle of this level, or the next one if that is solved. */
function nextFree(level: Level, from = loadFree()?.[level] ?? 1) {
  let number = from;
  while (loadGame(freeId(level, number))?.won) number++;
  return number;
}

function playOn() {
  if (puzzle.tutorial) openLink();
  else if (puzzle.free) openFree(puzzle.free, nextFree(puzzle.free, puzzle.number + 1));
  else showLevels();
}

function step(n: number) {
  if (puzzle.free) openFree(puzzle.free, puzzle.number + n);
  else if (puzzle.day) open(addDays(puzzle.day, n));
}

const unfulfilled = () =>
  puzzle.wishes.flatMap((w, i) => (fulfilled(w, game.seats, puzzle.room) ? [] : [i]));

/* --- Moves --- */

const snapshot = () => JSON.stringify({ seats: game.seats, marks: game.marks });

function change(action: () => void) {
  if (game.won) return;
  const { seats } = game;
  const before = JSON.stringify(seats);
  const last = snapshot();
  action();
  if (JSON.stringify(game.seats) !== before) {
    undo.push(last);
    if (game.clue?.solved) game.clue = null;
    broken = [];
    message = '';
    landed = newNeighbour(puzzle, JSON.parse(before) as Seats, game.seats);
  }
  selected = null;
  persist();
  render();
}

/* Moves someone to a desk, or off the plan without a desk. Whoever sat there takes the old desk. */
function seat(who: Person, cell?: number) {
  if (game.fixed.includes(who)) return;
  const other = cell === undefined ? undefined : at(cell);
  if (other && game.fixed.includes(other)) return;
  const old = game.seats[who];
  if (other && other !== who) {
    if (old === undefined) delete game.seats[other];
    else game.seats[other] = old;
  }
  if (cell === undefined) delete game.seats[who];
  else game.seats[who] = cell;
}

function tapPerson(p: Person) {
  if (game.won || game.fixed.includes(p)) return;
  selected = selected === p ? null : p;
  render();
}

/* Own notes are only for the player. Hints never build on them, because they can be wrong. */
function changeMarks(marks: Notes) {
  undo.push(snapshot());
  game.marks = marks;
  message = '';
  persist();
  render();
}

function toggleMark(who: Person, cell: number) {
  const { [who]: old = [], ...others } = game.marks;
  const desks = old.includes(cell) ? old.filter((d) => d !== cell) : [...old, cell];
  changeMarks(desks.length ? { ...others, [who]: desks } : others);
}

/* Whose notes to show at this desk. Whoever sits already needs none, unless selected. */
const markedBy = (cell: number) =>
  game.won || at(cell)
    ? []
    : puzzle.staff.filter(
        (p) => game.marks[p]?.includes(cell) && (p === selected || game.seats[p] === undefined),
      );

function tapDesk(cell: number) {
  if (game.won) return;
  const there = at(cell);
  const who = selected;
  if (noting) {
    if (there) tapPerson(there);
    else if (who) toggleMark(who, cell);
  } else if (who && who !== there) change(() => seat(who, cell));
  else if (there) tapPerson(there);
}

function check() {
  if (game.won || waiting().length) return;
  broken = unfulfilled();
  game.results.push(puzzle.wishes.map((w, i) => !broken.includes(i)));
  if (broken.length === (puzzle.open ? 1 : 0)) {
    game.won = true;
    game.clue = null;
    game.onTime = puzzle.day === today;
    message = wonText();
  } else {
    message = puzzle.open ? t.wrongOpen(broken.length) : t.wrong(broken.length);
  }
  selected = null;
  /* The game is only saved below, so until then the achievements are those from before. */
  const before = game.won && puzzle.day ? earned(today) : null;
  persist();
  if (before) awarded = earned(today).filter((id) => !before.includes(id));
  if (game.won) celebrate();
  checked = true;
  render();
  checked = false;
  if (game.won && !endParty) showWon();
}

/* The office celebrates before the result covers it. */
function celebrate() {
  if (calmly()) return;
  endParty = throwParty($('room'), style.draw(punch), () => {
    endParty = null;
    render();
    if (!document.querySelector('dialog[open]')) showWon();
  });
}

function wonText() {
  if (puzzle.tutorial) return t.tutorial.won;
  if (puzzle.open) return t.wonOpen(name(puzzle.wishes[broken[0]!]!.who));
  return puzzle.free ? t.wonFree : t.won;
}

/* --- Hints --- */

/* A hint first says which wishes to look at. It is over once the player has found the answer, and
   pauses while somebody it builds on has left the right desk. */
function clue() {
  const c = game.clue;
  if (!c || c.solved) return c;
  if (c.who ? right(c.who) : game.openShown) return null;
  return c.seated.every(right) ? c : null;
}

function hint() {
  if (game.won) return;
  selected = null;
  message = '';
  if (clue() && !clue()!.solved) solveClue();
  else {
    const sure = puzzle.staff.filter(right);
    /* Once everyone in the open wish sits right, the plan already shows that it is the open one. */
    const open = puzzle.wishes[openWish(puzzle)];
    if (open && involved(open).every(right)) game.openShown = true;
    const step = nextStep(puzzle, sure, game.notes, game.openShown);
    if (step) {
      game.clue = step;
      game.hints++;
    } else message = t.allRight;
  }
  persist();
  render();
}

/* The second tap on the same hint shows the answer. */
function solveClue() {
  const c = game.clue!;
  c.solved = true;
  if (!c.who) game.openShown = true;
  else if (c.desks.length > 1) game.notes[c.who] = c.desks;
  else {
    seat(c.who, c.desks[0]);
    game.fixed.push(c.who);
    broken = [];
    /* Undo must not bring back a seating without the hint. */
    undo = [];
  }
}

function clueText() {
  const c = clue()!;
  const names = (people: Person[]) => t.list(people.map(name));
  const authors = names([...new Set(c.wishes.map((i) => puzzle.wishes[i]!.who))]);
  if (c.solved) {
    if (!c.who) return t.openFound(name(puzzle.wishes[openWish(puzzle)]!.who));
    if (c.desks.length > 1) return t.narrowed(name(c.who), c.desks.length);
    return t.hinted(name(c.who), c.wishes.length);
  }
  /* People placed by a hint are underlined, the player already knows that they sit right. */
  const seated = c.seated.filter((p) => !game.fixed.includes(p));
  return [
    c.who ? t.where(name(c.who), authors, c.wishes.length) : t.conflict(authors, c.wishes.length),
    seated.length && t.alreadyRight(names(seated), seated.length),
    c.noted.length && t.remember(names(c.noted)),
  ]
    .filter(Boolean)
    .join(' ');
}

/* Desks that are left for the selected person, or for the one the last hint was about. */
function markedDesks(): number[] {
  if (game.won) return [];
  const c = clue();
  const who = selected ?? (c?.solved && c.desks && c.desks.length > 1 ? c.who : null);
  return (who && game.notes[who]) ?? [];
}

/* --- Drawing --- */

const moodOf = (p: Person): Mood => {
  if (broken.some((i) => puzzle.wishes[i]!.who === p)) return 'sad';
  if (endParty) return 'cheer';
  return game.won ? 'happy' : 'calm';
};

/* Once the puzzle is solved, everyone next to Kevin moves away from him, except those who wanted
   to sit there. Returns the direction as columns and rows. */
function awayFromKevin(p: Person) {
  const { cols } = puzzle.room;
  /* Kevin is in every puzzle, and in a solved one everyone sits. */
  const [me, kevin] = [game.seats[p]!, game.seats.kevin!];
  if (!game.won || !adjacent(me, kevin, cols)) return null;
  if (puzzle.wishes.some((w, i) => likesKevin(w, p) && !broken.includes(i))) return null;
  return [(me % cols) - (kevin % cols), Math.floor(me / cols) - Math.floor(kevin / cols)];
}

/* Some wishes do not need the names or the details. */
function wishText(w: Wish) {
  const write: (names: string[], w: Wish) => string = t.wishes[w.type];
  return write(
    involved(w).map((p) => `<b>${name(p)}</b>`),
    w,
  );
}

const stars = (n: number) =>
  `<i role="img" aria-label="${t.stars(n)}">` +
  `${[1, 2, 3, 4, 5].map((i) => `<svg viewBox="0 0 12 12" class="${i <= n ? 'on' : ''}"><circle cx="6" cy="6" r="4.5"/></svg>`).join('')}</i>`;

function renderStatus() {
  const lesson = !!puzzle.tutorial && !game.won;
  $('status').classList.toggle('lesson', lesson);
  if (lesson) {
    $('status').innerHTML = [message, lessonText()].filter(Boolean).join(' ');
    return;
  }
  const text = message
    ? message
    : game.won
      ? wonText()
      : selected
        ? (noting ? t.noteFor : t.place)(name(selected))
        : clue()
          ? clueText()
          : noting
            ? t.pickToNote
            : waiting().length
              ? t.pick
              : t.allSeated;
  $('status').textContent = text;
  const said = remark();
  if (!said) return;
  /* Whoever sees this has just placed somebody and needs no explanation of how to do that. */
  if (text === t.pick) $('status').textContent = '';
  $('status').insertAdjacentHTML('beforeend', ` <span class="remark">${said}</span>`);
}

const quote = (p: Person, text: string) => `<b>${name(p)}:</b> <i>${text}</i>`;

/* What somebody adds to the line below the plan, if anything. Messages and hints come first. */
function remark() {
  if (puzzle.tutorial || game.won || message || noting) return null;
  if (selected) {
    const moment = momentOf(puzzle.day ?? today);
    if (!moment || game.seats[selected] !== undefined) return null;
    return quote(selected, t.jokes.moments[selected][moment]);
  }
  return landed && !clue() ? quote(landed, t.jokes.moments[landed].nextToKevin) : null;
}

/* --- Rows --- */

const ROW_TIME = 2600;
const ROW_DELAY = 350;
let rowTimer: ReturnType<typeof setTimeout> | undefined;

/* Which rows a wish is about and what to say about them. This only looks at who already has a desk,
   never at the solution. While nobody in the wish has one, all rows show what a row is. */
function rowsOf(w: Wish): { rows: number[]; text: string } | null {
  const { cols, cells } = puzzle.room;
  const count = cells.length / cols;
  if (w.type === 'back') return { rows: [count - 1], text: t.backRow };
  if (w.type !== 'row' && w.type !== 'notRow') return null;
  const seated = [w.other, w.who].find((p) => p && game.seats[p] !== undefined);
  if (!seated) return { rows: [...Array(count).keys()], text: t.allRows };
  const row = Math.floor(game.seats[seated]! / cols);
  return { rows: [row], text: t.rowOf(name(seated), row + 1) };
}

function hideRows() {
  clearTimeout(rowTimer);
  for (const el of document.querySelectorAll('#plan .row:not(.lesson)')) el.remove();
  $('status').style.minHeight = '';
}

function showRows(w: Wish) {
  hideRows();
  renderStatus();
  const found = rowsOf(w);
  if (!found) return;
  /* The wishes below must not jump while the shorter text is there. */
  $('status').style.minHeight = `${$('status').getBoundingClientRect().height}px`;
  $('status').textContent = found.text;
  $('plan').insertAdjacentHTML(
    'afterbegin',
    found.rows
      .map((r, i) => `<div class="row" style="--row: ${r}; --delay: ${i * ROW_DELAY}ms"></div>`)
      .join(''),
  );
  rowTimer = setTimeout(
    () => {
      hideRows();
      renderStatus();
    },
    ROW_TIME + (found.rows.length - 1) * ROW_DELAY,
  );
}

/* The season is that of the puzzle, the time of day is always the real one. */
const renderWindows = () =>
  drawWindows(
    $('windows'),
    sceneOf(puzzle.day ?? today, puzzle.id, new Date()),
    puzzle.room.cols,
    style,
  );

function render() {
  hideRows();
  /* Rebuilding the buttons would lose the keyboard focus. */
  const focus = (document.activeElement as HTMLElement | null)?.dataset;
  const again = focus?.cell
    ? `[data-cell="${focus.cell}"]`
    : focus?.who && `[data-who="${focus.who}"]`;

  document.documentElement.lang = language;
  document.title = t.title;
  $('title').innerHTML = style.title(t.title);
  $('title').ariaLabel = t.title;
  const manifest = `./manifest.${language}.webmanifest`;
  if ($('manifest').getAttribute('href') !== manifest) $('manifest').href = manifest;
  $('update').firstElementChild!.textContent = t.newVersion;
  $('reload').textContent = t.reload;
  $('help').textContent = t.rules;
  $('open-styles').ariaLabel = t.chooseStyle;
  renderNews();
  $('language').textContent =
    t === languages.de ? languages.en.languageName : languages.de.languageName;
  $('language').lang = language === 'de' ? 'en' : 'de';
  const { free, day, number, tutorial } = puzzle;
  const lesson = tutorial && !game.won ? lessonOf(game.seats) : null;
  $('weekday').textContent = tutorial
    ? t.tutorial.title
    : free
      ? t.levels[free]
      : `${t.week[weekday(day)]}, ${t.date(day)}`;
  $('about').innerHTML = tutorial
    ? t.tutorial.step(lesson?.number ?? STEPS.length, STEPS.length)
    : (free ? `${t.free} ${number}` : t.puzzleNumber(number)) + stars(puzzle.stars);
  for (const id of ['previous', 'following'] as const) $(id).hidden = !!tutorial;
  $('open-calendar').disabled = !!tutorial;
  $('calendar-icon').ariaLabel = t.calendar;
  $('calendar-icon').toggleAttribute('hidden', !!free || !!tutorial);
  $('levels-icon').ariaLabel = t.chooseLevel;
  $('levels-icon').toggleAttribute('hidden', !free);
  $('previous').ariaLabel = free ? t.previousFree : t.previous;
  $('previous').disabled = free ? number === 1 : !!day && day <= FIRST_DAY;
  $('following').ariaLabel = free ? t.followingFree : t.following;
  $('following').disabled = !free && !!day && day >= today;

  const { cols, cells } = puzzle.room;
  const marked = markedDesks();
  /* Drawing again must not start blinking and steam from the beginning. */
  $('desktop').style.setProperty('--clock', `${-performance.now() / 1000}s`);
  $('room').classList.toggle('party', !!endParty);
  /* Free puzzles have no weekday, there the colours change with the number. */
  document.documentElement.dataset.weekday = String(free ? number % 7 : weekday(day ?? today));
  renderWindows();
  $('edges').innerHTML = style.edges(puzzle.room, {
    selected,
    cell: selected ? game.seats[selected] : undefined,
    formula: game.won ? t.formulas.won : selected ? t.formulas.who(name(selected)) : t.formulas.all,
    nowhere: t.formulas.nowhere,
    fax: [
      tutorial ? t.tutorial.title : free ? t.puzzleNumber(number) : t.date(day),
      t.fax.from,
      game.won ? t.fax.sent : t.fax.to(selected && name(selected)),
      t.fax.page(Object.keys(game.seats).length, puzzle.staff.length),
    ],
  });
  $('windows').ariaLabel = t.window;
  $('plan').ariaLabel = t.plan;
  $('plan').style.setProperty('--cols', String(cols));
  $('plan').style.setProperty('--rows', String(cells.length / cols));
  $('windows').style.setProperty('--cols', String(cols));
  $('plan').innerHTML = cells
    .map((kind, i) => {
      if (kind === 'gap') return '<div class="gap"></div>';
      /* The meeting room is one object across two cells. */
      if (kind === 'meeting' && i % cols && cells[i - 1] === 'meeting') return '';
      if (kind !== 'desk')
        return `<div class="object ${kind}">${style.draw(objects[kind])}<span>${t.objects[kind]}</span></div>`;
      const p = at(i);
      const r = Math.floor(i / cols) + 1;
      const c = (i % cols) + 1;
      const away = p && awayFromKevin(p);
      const notes = markedBy(i);
      const classes = [
        'desk',
        p && 'taken',
        p && p === selected && 'selected',
        p && game.fixed.includes(p) && 'fixed',
        marked.includes(i) && 'marked',
        p && shown[p] !== i && 'landing',
        p && checked && moodOf(p) === 'sad' && 'upset',
        away && 'away',
      ];
      return `<button type="button" class="${classes.filter(Boolean).join(' ')}" data-cell="${i}" ${away ? `style="--dx: ${away[0]}; --dy: ${away[1]}"` : ''} ${p ? `data-drag="${p}"` : ''}
        aria-label="${p ? t.takenDesk(name(p), r, c) : t.emptyDesk(r, c)}${marked.includes(i) ? `, ${t.markedDesk}` : ''}${notes.length ? `, ${t.notedDesk(t.list(notes.map(name)))}` : ''}" aria-pressed="${!!p && p === selected}">
        ${p ? style.draw(person(p, moodOf(p))) : ''}${style.draw(desk(p))}${p ? `<span>${name(p)}</span>` : ''}${notes.length ? `<small>${notes.map((n) => `<i ${n === selected ? 'class="own"' : ''}>${shortName(name(n))}</i>`).join('')}</small>` : ''}</button>`;
    })
    .join('');
  if (lesson?.row !== undefined)
    $('plan').insertAdjacentHTML(
      'afterbegin',
      `<div class="row lesson" style="--row: ${lesson.row}"></div>`,
    );
  shown = { ...game.seats };

  $('tray').innerHTML = waiting()
    .map(
      (p) =>
        `<button type="button" data-who="${p}" data-drag="${p}" class="${p === selected ? 'selected' : ''}" aria-pressed="${p === selected}">${style.draw(person(p))}<span>${name(p)}</span></button>`,
    )
    .join('');
  $('tray').hidden = !waiting().length;
  $('desktop').classList.toggle('placing', !!selected);
  $('desktop').classList.toggle('tutorial', !!tutorial);
  renderStatus();

  for (const id of ['undo', 'reset', 'hint', 'check'] as const) $(id).textContent = t[id];
  if (clue() && !clue()!.solved) $('hint').textContent = t.solveHint;
  /* A solved plan needs no tools any more. */
  $('note').lastElementChild!.textContent = $('note').ariaLabel = t.note;
  $('note').ariaPressed = String(noting);
  for (const id of ['undo', 'reset', 'note', 'hint'] as const)
    $(id).hidden = game.won || !!tutorial;
  /* In the introduction this button leaves it at any time. */
  $('more').hidden = !game.won && !tutorial;
  $('more').textContent = tutorial
    ? t.tutorial[game.won ? 'leave' : 'skip']
    : free
      ? t.followingFree
      : t.playOn;
  $('check').hidden = !!tutorial && game.won;
  $('tools').classList.toggle('won', game.won || !!tutorial);
  $('undo').disabled = game.won || !undo.length;
  $('reset').disabled =
    game.won ||
    (noting
      ? !Object.keys(game.marks).length
      : waiting().length === puzzle.staff.length - game.fixed.length);
  $('hint').disabled = game.won;
  $('check').disabled = !game.won && waiting().length > 0;
  if (game.won) $('check').textContent = t.share;

  $('wishes-title').textContent = t.wishesTitle;
  $('task').textContent = puzzle.open ? t.openTask : t.task;
  $('task').className = puzzle.open ? 'open' : '';
  /* For a stamp on ticked wishes, if the style has one */
  $('wishes').style.setProperty('--done', JSON.stringify(t.done));
  $('wishes').innerHTML = puzzle.staff
    .map((p) => {
      const mine = puzzle.wishes.flatMap((w, i) => (w.who === p ? [[w, i] as const] : []));
      return `<li class="${p === selected ? 'selected' : ''}">
        <button type="button" class="face" data-who="${p}" aria-pressed="${p === selected}">${style.draw(person(p, moodOf(p)))}<span><b>${name(p)}</b>${t.jobs[p]}</span></button>
        ${mine
          .map(
            ([
              w,
              i,
            ]) => `<label class="${game.ticks.includes(i) ? 'ticked' : ''} ${broken.includes(i) ? 'broken' : ''} ${pointedAt().includes(i) ? 'clue' : ''}">
          <input type="checkbox" id="wish-${i}" data-wish="${i}" aria-label="${t.tick}" ${game.ticks.includes(i) ? 'checked' : ''} />
          <span>${wishText(w)} <i>${jokeOf(t, w)}</i>${game.openShown && i === openWish(puzzle) ? ` <em>${t.staysOpen}</em>` : ''}</span></label>`,
          )
          .join('')}</li>`;
    })
    .join('');
  if (again) document.querySelector<HTMLElement>(again)?.focus({ preventScroll: true });
}

/* --- Dialogs --- */

/* A language without a changelog of its own shows the English one. */
const changelogs: Partial<Record<Language, Version[]>> & { en: Version[] } = {
  en: parseChangelog(english),
  de: parseChangelog(german),
};
const spoken = (): Language => (changelogs[language] ? language : 'en');
/* On the very first visit everything is new, so nothing is worth pointing out. */
if (!load('seenVersion') && !load('seenRules')) markRead(changelogs.en);

function renderNews() {
  const [, label, badge] = [...$('open-changelog').children] as [Element, HTMLElement, HTMLElement];
  const n = unread(changelogs[spoken()]!).length;
  label.textContent = t.changelog.title;
  badge.textContent = String(n);
  badge.hidden = !n;
  $('open-changelog').ariaLabel = [t.changelog.title, n && t.changelog.count(n)]
    .filter(Boolean)
    .join(', ');
}

function openChangelog() {
  showChangelog({ t, language, versions: changelogs[spoken()]!, spoken: spoken() });
  renderNews();
}

/* The focus starts at the title. On the button at the end, small screens would open scrolled down. */
function showRules() {
  $('rules').innerHTML =
    `<h2 tabindex="-1" autofocus>${t.rules}</h2><ul>${t.help.map((x) => `<li>${x}</li>`).join('')}</ul>
    <form method="dialog"><button class="main">${t.close}</button><button type="button" id="to-tutorial">${t.tutorial.play}</button></form>
    ${legalLinks(t, language)}`;
  $('to-tutorial').onclick = startTutorial;
  $('rules').showModal();
}

/* Only on the very first visit. The puzzle is already open behind it. */
function showWelcome() {
  $('welcome').innerHTML = `<h2 id="welcome-title">${t.title}</h2>
    ${t.tutorial.welcome.map((x) => `<p>${x}</p>`).join('')}
    <form method="dialog"><button type="button" id="play-tutorial" class="main">${t.tutorial.play}</button><button type="button" id="bring-progress">${t.transfer.bring}</button><button>${t.tutorial.skip}</button></form>`;
  $('play-tutorial').onclick = startTutorial;
  $('bring-progress').onclick = () => openTransfer();
  $('welcome').showModal();
  save('seenRules', true);
}

const openCalendar = () => {
  if (puzzle.day)
    showCalendar({
      t,
      today,
      current: puzzle.day,
      open,
      openAchievements,
      transfer: () => openTransfer(),
    });
};
const openAchievements = () => showAchievements({ t, today, draw: style.draw });

/* Takes the progress to another device, or brings it here */
async function openTransfer(message?: string) {
  persist();
  const code = await writeCode();
  closeDialogs();
  showTransfer({ t, code, message, take: takeProgress });
}

async function takeProgress(text: string) {
  const progress = await readCode(text);
  if (!progress) return false;
  /* The puzzle on the plan counts as it is now, and may be further on the other device. */
  persist();
  const taken = merge(progress);
  const wanted = load('language');
  if (isLanguage(wanted)) language = wanted;
  t = languages[language];
  if (taken) open(puzzle.id);
  setTheme(load('theme'));
  style = await loadStyle(load('style') ?? DEFAULT);
  wear(style);
  render();
  await openTransfer(taken ? t.transfer.taken(taken) : t.transfer.nothing);
  return true;
}

/* Another puzzle of any difficulty */
function showLevels() {
  const row = ([level, plan]: [Level, Plan]) => {
    const number = nextFree(level);
    const started = Object.keys(loadGame(freeId(level, number))?.seats ?? {}).length;
    return `<button type="button" data-level="${level}" data-number="${number}" ${level === puzzle.free ? 'aria-current="true"' : ''}>
      <b>${t.levels[level]}</b>${stars(plan.stars)}
      <span>${t.people(plan.people)}</span><span>${t.puzzleNumber(number)}${started ? `, ${t.dayStates.started}` : ''}</span></button>`;
  };
  $('free').innerHTML = `<h2 id="free-title">${t.free}</h2>
    <p>${t.freeNote}</p>
    <div class="levels">${(Object.entries(LEVELS) as [Level, Plan][]).map(row).join('')}</div>
    <form method="dialog">${puzzle.free ? `<button id="to-today" class="main">${t.toToday}</button>` : ''}<button>${t.closeCalendar}</button></form>`;
  if (puzzle.free) $('to-today').onclick = () => open(today);
  if (!$('free').open) $('free').showModal();
}

/* Every style shows Kevin at his desk. */
async function showStyles() {
  const all = await Promise.all(STYLES.map(loadStyle));
  const samples = STYLES.flatMap((id, i) => (all[i]!.id === id ? [all[i]!] : []));
  const theme = document.documentElement.dataset.theme ?? 'auto';
  $('styles').innerHTML = `<h2 id="styles-title">${t.chooseStyle}</h2>
    <div class="samples">${samples
      .map(
        ({ id, draw }) =>
          `<button type="button" data-style-id="${id}" ${id === style.id ? 'aria-current="true"' : ''}>
        <span class="sample ${id}">${draw(person('kevin', 'happy'))}${draw(desk('kevin'))}</span><b>${t.styles[id]}</b></button>`,
      )
      .join('')}</div>
    <fieldset class="themes"><legend>${t.theme}</legend>${THEMES.map(
      (id) =>
        `<label><input type="radio" name="theme" value="${id}" ${id === theme ? 'checked' : ''} /><span>${t.themes[id]}</span></label>`,
    ).join('')}</fieldset>
    <form method="dialog"><button>${t.closeCalendar}</button></form>`;
  /* The dialog stays open, it already shows the difference. */
  $('styles').onchange = (e) => {
    const { value } = e.target as HTMLInputElement;
    save('theme', value);
    setTheme(value);
    wear(style);
  };
  $('styles').onclick = (e) => {
    const id = closest(e, '[data-style-id]')?.dataset.styleId;
    if (!id) return;
    style = samples.find((sample) => sample.id === id)!;
    save('style', id);
    wear(style);
    $('styles').close();
    render();
  };
  if (!$('styles').open) $('styles').showModal();
}

function streak() {
  const solved = (day: string) => loadGame(day)?.onTime;
  let day = solved(today) ? today : addDays(today, -1);
  let n = 0;
  for (; solved(day); day = addDays(day, -1)) n++;
  return n;
}

function shareText(puzzle: DailyPuzzle | FreePuzzle) {
  const faces = game.results.map((r) => r.map((ok) => (ok ? '🙂' : '😤')).join(''));
  const head = t.shareText(
    puzzle.number,
    puzzle.free ? `${t.free}: ${t.levels[puzzle.free]}` : t.week[weekday(puzzle.day)]!,
    clock(game.seconds),
    game.results.length,
    game.hints,
  );
  /* Inside another page the address would be of no use to anyone. */
  const link =
    window.top === window && location.protocol === 'https:' ? [`${page()}#${puzzle.id}`] : [];
  return [head, ...faces.slice(-6), ...link].join('\n');
}

function showWon() {
  const mood = (p: Person): Mood => (moodOf(p) === 'sad' ? 'sad' : 'cheer');
  const team = `<div class="team">${puzzle.staff.map((p) => style.draw(person(p, mood(p)))).join('')}</div>`;
  if (puzzle.tutorial) {
    $('won').innerHTML = `${team}<h2>${t.tutorial.wonTitle}</h2>
      <p>${wonText()}</p><p>${t.tutorial.after}</p>
      <form method="dialog"><button type="button" id="play-on" class="main">${t.tutorial.leave}</button></form>`;
    $('play-on').onclick = () => {
      $('won').close();
      playOn();
    };
    $('won').showModal();
    return;
  }
  const facts: [string, string | number][] = [
    [t.time, clock(game.seconds)],
    [t.attempts, game.results.length],
    [t.hints, game.hints],
    ...(puzzle.free ? [] : [[t.streak, streak()] satisfies [string, number]]),
  ];
  const { who, line } = speakerOf(puzzle, puzzle.wishes[broken[0]!]?.who);
  $('won').innerHTML = `${team}
    <h2>${t.wonTitle}</h2>
    <p>${wonText()}</p>
    <p class="remark">${quote(who, t.jokes.moments[who].solved[line]!)}</p>
    ${awarded.length ? `<button type="button" id="awarded"><span>${t.achievements.awarded(awarded.length)}</span>${awarded.map((id) => `<b>${t.achievements.list[id].title}</b>`).join('')}</button>` : ''}
    <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <textarea id="result" readonly rows="${Math.min(game.results.length, 6) + 2}" aria-label="${t.share}">${shareText(puzzle)}</textarea>
    <form method="dialog"><button type="button" id="copy" class="main">${t.share}</button><button type="button" id="play-on">${puzzle.free ? t.followingFree : t.playOn}</button><button>${t.look}</button></form>`;
  $('play-on').onclick = () => {
    $('won').close();
    playOn();
  };
  if (awarded.length) $('awarded').onclick = openAchievements;
  $('copy').onclick = async () => {
    $('result').select();
    try {
      await navigator.clipboard.writeText($('result').value);
      $('copy').textContent = t.copied;
    } catch {
      /* The text stays selected, so it can be copied by hand. */
    }
  };
  if (!$('won').open) $('won').showModal();
}

/* --- Input --- */

let drag: { who: Person; x: number; y: number; id: number; ghost: HTMLElement | null } | null =
  null;
let dragged = false;

document.addEventListener('pointerdown', (e) => {
  dragged = false;
  /* The attribute comes from `render`. */
  const who = closest(e, '[data-drag]')?.dataset.drag as Person | undefined;
  if (!who || e.button || game.won || game.fixed.includes(who)) return;
  drag = { who, x: e.clientX, y: e.clientY, id: e.pointerId, ghost: null };
});
document.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    drag.ghost = document.createElement('div');
    drag.ghost.id = 'ghost';
    drag.ghost.innerHTML = style.draw(person(drag.who));
    document.body.append(drag.ghost);
    dragged = true;
  }
  drag.ghost.style.translate = `${e.clientX}px ${e.clientY}px`;
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]');
  for (const el of document.querySelectorAll('.over')) if (el !== over) el.classList.remove('over');
  over?.classList.add('over');
});
const endDrag = (e: PointerEvent, drop: boolean) => {
  if (!drag || e.pointerId !== drag.id) return;
  const { who, ghost } = drag;
  drag = null;
  if (!ghost) return;
  ghost.remove();
  for (const el of document.querySelectorAll('.over')) el.classList.remove('over');
  if (!drop) return;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const cell = target?.closest<HTMLElement>('[data-cell]');
  if (cell) change(() => seat(who, +cell.dataset.cell!));
  else if (!target?.closest('#room')) change(() => seat(who));
};
document.addEventListener('pointerup', (e) => endDrag(e, true));
document.addEventListener('pointercancel', (e) => endDrag(e, false));

document.addEventListener('click', (e) => {
  /* A drag that ends on the button where it started also counts as a click. */
  if (dragged) {
    dragged = false;
    return;
  }
  const cell = closest(e, '[data-cell]');
  const who = closest(e, '[data-who]');
  const chosen = selected;
  if (cell) {
    message = '';
    tapDesk(+cell.dataset.cell!);
  } else if (who) {
    message = '';
    tapPerson(who.dataset.who as Person);
  } else if (closest(e, '#tray') && chosen) change(() => seat(chosen));
});
$('wishes').addEventListener('change', (e) => {
  const box = e.target as HTMLInputElement;
  const i = +box.dataset.wish!;
  game.ticks = box.checked ? [...game.ticks, i] : game.ticks.filter((x) => x !== i);
  box.closest('label')!.classList.toggle('ticked', box.checked);
  persist();
  showRows(puzzle.wishes[i]!);
});

$('previous').onclick = () => step(-1);
$('following').onclick = () => step(1);
$('open-calendar').onclick = () => (puzzle.free ? showLevels() : openCalendar());
$('more').onclick = playOn;
$('free').onclick = (e) => {
  const button = closest(e, '[data-level]');
  if (!button) return;
  $('free').close();
  openFree(button.dataset.level as Level, +button.dataset.number!);
};
$('help').onclick = showRules;
$('open-changelog').onclick = openChangelog;
$('open-styles').onclick = showStyles;
$('language').onclick = () => {
  language = language === 'de' ? 'en' : 'de';
  t = languages[language];
  message = '';
  save('language', language);
  render();
};
$('undo').onclick = () => {
  if (!undo.length || game.won) return;
  const last = JSON.parse(undo.pop()!) as Pick<Game, 'seats' | 'marks'>;
  const sameSeats = JSON.stringify(last.seats) === JSON.stringify(game.seats);
  Object.assign(game, last);
  message = '';
  if (sameSeats) {
    persist();
    return render();
  }
  broken = [];
  landed = null;
  if (game.clue?.solved) game.clue = null;
  selected = null;
  persist();
  render();
};
$('reset').onclick = () => {
  if (noting) return changeMarks({});
  change(() => {
    for (const p of puzzle.staff) if (!game.fixed.includes(p)) delete game.seats[p];
  });
};
$('note').onclick = () => {
  noting = !noting;
  message = '';
  render();
};
$('hint').onclick = hint;
$('check').onclick = () => (game.won ? showWon() : check());

/* An installed app can stay open for days. A new day brings its puzzle, but never interrupts one. */
function checkDay() {
  const now = localDay();
  if (now === today) return;
  const wasToday = puzzle.free || puzzle.day === today;
  const idle = game.won || !isStarted(game);
  today = now;
  if (wasToday && idle && !document.querySelector('dialog[open]')) open(today);
  else {
    updateAddress();
    render();
  }
  if ($('calendar').open) openCalendar();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) persist();
  else checkDay();
});

$('reload').onclick = () => {
  persist();
  location.reload();
};
startServiceWorker(() => ($('update').hidden = false));

/* Time only runs while the page is visible, no dialog is open and the intro is over. */
setInterval(() => {
  if (!document.hidden) {
    checkDay();
    renderWindows();
  }
  if (game.won || document.hidden || document.querySelector('dialog[open]')) return;
  if (softCapSplash.active) return;
  game.seconds++;
  if (game.seconds % 5 === 0) persist();
}, 1000);

/* Whoever skips the intro with a key may still hold it when the welcome opens. Its repetitions
   would press the button there, so they do not count until a key goes down or up again. */
function ignoreHeldKey() {
  const ignore = (e: KeyboardEvent) => {
    if (e.type === 'keydown' && e.repeat) return e.preventDefault();
    removeEventListener('keydown', ignore, true);
    removeEventListener('keyup', ignore, true);
  };
  softCapSplash.done.then(() => {
    addEventListener('keydown', ignore, true);
    addEventListener('keyup', ignore, true);
  });
}

/* A link can also arrive while the game is already open. */
window.addEventListener('hashchange', () => {
  closeDialogs();
  openLink();
});
wear(style);
openLink();
/* The intro (public/softcap-splash.js) lies on top of the game until it is `done`. */
if (softCapSplash.active) ignoreHeldKey();
if (brought) {
  save('seenRules', true);
  message = t.transfer.taken(brought);
  render();
} else if (brought === null) {
  message = t.transfer.wrong;
  render();
}
if (!load('seenRules')) softCapSplash.done.then(showWelcome);
