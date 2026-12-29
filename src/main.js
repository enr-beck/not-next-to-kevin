import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import './style.css';
import './room.css';
import './motion.css';
import english from '../CHANGELOG.md?raw';
import german from '../CHANGELOG.de.md?raw';
import { desk, objects, person, punch } from './art.js';
import { clock, showCalendar } from './calendar.js';
import { markRead, parseChangelog, showChangelog, unread } from './changelog.js';
import { jokeOf, languages, preferredLanguage } from './lang/index.js';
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
} from './puzzle.js';
import { nextStep, openWish } from './hints.js';
import { calmly, throwParty } from './motion.js';
import { adjacent, fulfilled, involved } from './rules.js';
import { startServiceWorker } from './pwa.js';
import { dayKey, load, save } from './store.js';
import { DEFAULT, STYLES, THEMES, loadStyle, setTheme, wear } from './styles.js';
import { STEPS, TUTORIAL, lessonOf } from './tutorial.js';
import { drawWindows, sceneOf } from './windows.js';

const $ = (id) => document.getElementById(id);
let today = localDay();

let language = languages[load('language')]
  ? load('language')
  : preferredLanguage(navigator.languages);
let t = languages[language];
setTheme(load('theme'));
/* The art style, see styles.js */
let style = await loadStyle(load('style') ?? DEFAULT);
let puzzle;
/* seats: { person: cell }, fixed: people placed by a hint, ticks: numbers of ticked wishes,
   hints: how many were asked for, clue: the last one, a step from hints.js that is `solved` or not,
   notes: { person: desks left after a hint }, openShown: the open wish is known from a hint,
   results: one list of true/false per check, one entry per wish */
let game;
let undo = [];
let selected = null;
let broken = [];
let message = '';
/* The seats that were drawn last. Whoever sits elsewhere now drops onto the chair. */
let shown = {};
/* True only while drawing the result of a check */
let checked = false;
/* Ends the party after a solved puzzle, null when there is none */
let endParty = null;

const fresh = () => ({
  seats: {},
  fixed: [],
  ticks: [],
  hints: 0,
  clue: null,
  notes: {},
  openShown: false,
  results: [],
  seconds: 0,
  won: false,
});
const persist = () => puzzle.tutorial || save(dayKey(puzzle.id), game);
const at = (cell) => puzzle.staff.find((p) => game.seats[p] === cell);
const right = (p) => game.seats[p] === puzzle.seats[p];
const waiting = () => puzzle.staff.filter((p) => game.seats[p] === undefined);
const name = (p) => t.names[p];

/* id: a day or the id of a free puzzle */
function open(id) {
  const free = parseFree(id);
  start(free ? freePuzzle(free.level, free.number, free.edition) : puzzleOf(id), load(dayKey(id)));
}

function start(next, saved) {
  endParty?.();
  endParty = null;
  puzzle = next;
  /* Older saves only know the people placed by hints. */
  game = { ...fresh(), hints: saved?.fixed?.length ?? 0, ...saved };
  undo = [];
  selected = null;
  message = '';
  broken = game.won ? unfulfilled() : [];
  shown = { ...game.seats };
  updateAddress();
  render();
}

/* --- Address --- */

const page = () => location.href.split(/[?#]/)[0];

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
  const early = day > today;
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

function startTutorial() {
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  persist();
  start(TUTORIAL);
}

function lessonText() {
  const { id, wrong } = lessonOf(game.seats);
  return t.tutorial.steps[id][wrong ? 'wrong' : 'text'];
}

/* The wishes that a hint or the introduction points to */
const pointedAt = () =>
  puzzle.tutorial ? (game.won ? [] : lessonOf(game.seats).wishes) : (clue()?.wishes ?? []);

/* --- Free play --- */

/* Remembers the last number of each level. Puzzles from a link do not count until you go on from there. */
function openFree(level, number) {
  save('free', { ...load('free'), [level]: number });
  open(freeId(level, number));
}

/* The last puzzle of this level, or the next one if that is solved. */
function nextFree(level, from = load('free')?.[level] ?? 1) {
  let number = from;
  while (load(dayKey(freeId(level, number)))?.won) number++;
  return number;
}

function playOn() {
  if (puzzle.tutorial) openLink();
  else if (puzzle.free) openFree(puzzle.free, nextFree(puzzle.free, puzzle.number + 1));
  else showLevels();
}

function step(n) {
  if (puzzle.free) openFree(puzzle.free, puzzle.number + n);
  else open(addDays(puzzle.day, n));
}

const unfulfilled = () =>
  puzzle.wishes.flatMap((w, i) => (fulfilled(w, game.seats, puzzle.room) ? [] : [i]));

/* --- Moves --- */

function change(action) {
  if (game.won) return;
  const before = JSON.stringify(game.seats);
  action();
  if (JSON.stringify(game.seats) !== before) {
    undo.push(before);
    if (game.clue?.solved) game.clue = null;
    broken = [];
    message = '';
  }
  selected = null;
  persist();
  render();
}

/* Moves someone to a desk, or off the plan without a desk. Whoever sat there takes the old desk. */
function seat(who, cell) {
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

function tapPerson(p) {
  if (game.won || game.fixed.includes(p)) return;
  selected = selected === p ? null : p;
  render();
}

function tapDesk(cell) {
  if (game.won) return;
  const there = at(cell);
  if (selected && selected !== there) change(() => seat(selected, cell));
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
  persist();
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
  if (puzzle.open) return t.wonOpen(name(puzzle.wishes[broken[0]].who));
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
  if (clue() && !clue().solved) solveClue();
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
  const c = game.clue;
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
  const c = clue();
  const names = (people) => t.list(people.map(name));
  const authors = names([...new Set(c.wishes.map((i) => puzzle.wishes[i].who))]);
  if (c.solved) {
    if (!c.who) return t.openFound(name(puzzle.wishes[openWish(puzzle)].who));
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
function markedDesks() {
  if (game.won) return [];
  const c = clue();
  const who = selected ?? (c?.solved && c.desks?.length > 1 ? c.who : null);
  return game.notes[who] ?? [];
}

/* --- Drawing --- */

const moodOf = (p) => {
  if (broken.some((i) => puzzle.wishes[i].who === p)) return 'sad';
  if (endParty) return 'cheer';
  return game.won ? 'happy' : 'calm';
};

/* Once the puzzle is solved, everyone next to Kevin moves away from him, except those who wanted
   to sit there. Returns the direction as columns and rows. */
function awayFromKevin(p) {
  const { cols } = puzzle.room;
  const [me, kevin] = [game.seats[p], game.seats.kevin];
  if (!game.won || !adjacent(me, kevin, cols)) return null;
  const likesHim = (w, i) =>
    w.who === p &&
    ['next', 'between'].includes(w.type) &&
    involved(w).includes('kevin') &&
    !broken.includes(i);
  if (puzzle.wishes.some(likesHim)) return null;
  return [(me % cols) - (kevin % cols), Math.floor(me / cols) - Math.floor(kevin / cols)];
}

function wishText(w) {
  return t.wishes[w.type](
    involved(w).map((p) => `<b>${name(p)}</b>`),
    w,
  );
}

const stars = (n) =>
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
    : selected
      ? t.place(name(selected))
      : clue()
        ? clueText()
        : waiting().length
          ? t.pick
          : t.allSeated;
  $('status').textContent = text;
}

/* --- Rows --- */

const ROW_TIME = 2600;
const ROW_DELAY = 350;
let rowTimer = null;

/* Which rows a wish is about and what to say about them. This only looks at who already has a desk,
   never at the solution. While nobody in the wish has one, all rows show what a row is. */
function rowsOf(w) {
  const { cols, cells } = puzzle.room;
  const count = cells.length / cols;
  if (w.type === 'back') return { rows: [count - 1], text: t.backRow };
  if (w.type !== 'row' && w.type !== 'notRow') return null;
  const seated = [w.other, w.who].find((p) => game.seats[p] !== undefined);
  if (!seated) return { rows: [...Array(count).keys()], text: t.allRows };
  const row = Math.floor(game.seats[seated] / cols);
  return { rows: [row], text: t.rowOf(name(seated), row + 1) };
}

function hideRows() {
  clearTimeout(rowTimer);
  for (const el of document.querySelectorAll('#plan .row:not(.lesson)')) el.remove();
  $('status').style.minHeight = '';
}

function showRows(w) {
  hideRows();
  renderStatus();
  const found = rowsOf(w);
  if (!found) return;
  /* The wishes below must not jump while the shorter text is there. */
  $('status').style.minHeight = `${$('status').offsetHeight}px`;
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
  const focus = document.activeElement?.dataset;
  const again = focus?.cell
    ? `[data-cell="${focus.cell}"]`
    : focus?.who && `[data-who="${focus.who}"]`;

  document.documentElement.lang = language;
  document.title = t.title;
  $('title').innerHTML = style.title(t.title);
  $('title').ariaLabel = t.title;
  const manifest = `./manifest.${language}.webmanifest`;
  if ($('manifest').getAttribute('href') !== manifest) $('manifest').href = manifest;
  $('update').firstElementChild.textContent = t.newVersion;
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
  for (const id of ['previous', 'following']) $(id).hidden = !!tutorial;
  $('open-calendar').disabled = !!tutorial;
  $('calendar-icon').ariaLabel = t.calendar;
  $('calendar-icon').toggleAttribute('hidden', !!free || !!tutorial);
  $('levels-icon').ariaLabel = t.chooseLevel;
  $('levels-icon').toggleAttribute('hidden', !free);
  $('previous').ariaLabel = free ? t.previousFree : t.previous;
  $('previous').disabled = free ? number === 1 : day <= FIRST_DAY;
  $('following').ariaLabel = free ? t.followingFree : t.following;
  $('following').disabled = !free && day >= today;

  const { cols, cells } = puzzle.room;
  const marked = markedDesks();
  /* Drawing again must not start blinking and steam from the beginning. */
  $('desktop').style.setProperty('--clock', `${-performance.now() / 1000}s`);
  $('room').classList.toggle('party', !!endParty);
  /* Free puzzles have no weekday, there the colours change with the number. */
  document.documentElement.dataset.weekday = free ? number % 7 : weekday(day ?? today);
  renderWindows();
  $('edges').innerHTML = style.edges(puzzle.room, {
    selected,
    cell: game.seats[selected],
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
  $('plan').style.setProperty('--cols', cols);
  $('plan').style.setProperty('--rows', cells.length / cols);
  $('windows').style.setProperty('--cols', cols);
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
        aria-label="${p ? t.takenDesk(name(p), r, c) : t.emptyDesk(r, c)}${marked.includes(i) ? `, ${t.markedDesk}` : ''}" aria-pressed="${!!p && p === selected}">
        ${p ? style.draw(person(p, moodOf(p))) : ''}${style.draw(desk(p))}${p ? `<span>${name(p)}</span>` : ''}</button>`;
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

  for (const id of ['undo', 'reset', 'hint', 'check']) $(id).textContent = t[id];
  if (clue() && !clue().solved) $('hint').textContent = t.solveHint;
  /* A solved plan needs no tools any more. */
  for (const id of ['undo', 'reset', 'hint']) $(id).hidden = game.won || !!tutorial;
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
  $('reset').disabled = game.won || waiting().length === puzzle.staff.length - game.fixed.length;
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
      const mine = puzzle.wishes.flatMap((w, i) => (w.who === p ? [[w, i]] : []));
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
  if (again) document.querySelector(again)?.focus({ preventScroll: true });
}

/* --- Dialogs --- */

/* A language without a changelog of its own shows the English one. */
const changelogs = { en: parseChangelog(english), de: parseChangelog(german) };
const spoken = () => (changelogs[language] ? language : 'en');
/* On the very first visit everything is new, so nothing is worth pointing out. */
if (!load('seenVersion') && !load('seenRules')) markRead(changelogs.en);

function renderNews() {
  const [, label, badge] = $('open-changelog').children;
  const n = unread(changelogs[spoken()]).length;
  label.textContent = t.changelog.title;
  badge.textContent = n;
  badge.hidden = !n;
  $('open-changelog').ariaLabel = [t.changelog.title, n && t.changelog.count(n)]
    .filter(Boolean)
    .join(', ');
}

function openChangelog() {
  showChangelog({ t, language, versions: changelogs[spoken()], spoken: spoken() });
  renderNews();
}

function showRules() {
  $('rules').innerHTML = `<h2>${t.rules}</h2><ul>${t.help.map((x) => `<li>${x}</li>`).join('')}</ul>
    <form method="dialog"><button class="main">${t.close}</button><button type="button" id="to-tutorial">${t.tutorial.play}</button></form>`;
  $('to-tutorial').onclick = startTutorial;
  $('rules').showModal();
}

/* Only on the very first visit. The puzzle is already open behind it. */
function showWelcome() {
  $('welcome').innerHTML = `<h2 id="welcome-title">${t.title}</h2>
    ${t.tutorial.welcome.map((x) => `<p>${x}</p>`).join('')}
    <form method="dialog"><button type="button" id="play-tutorial" class="main">${t.tutorial.play}</button><button>${t.tutorial.skip}</button></form>`;
  $('play-tutorial').onclick = startTutorial;
  $('welcome').showModal();
  save('seenRules', true);
}

const openCalendar = () => showCalendar({ t, today, current: puzzle.day, open });

/* Another puzzle of any difficulty */
function showLevels() {
  const row = ([level, plan]) => {
    const number = nextFree(level);
    const started = Object.keys(load(dayKey(freeId(level, number)))?.seats ?? {}).length;
    return `<button type="button" data-level="${level}" data-number="${number}" ${level === puzzle.free ? 'aria-current="true"' : ''}>
      <b>${t.levels[level]}</b>${stars(plan.stars)}
      <span>${t.people(plan.people)}</span><span>${t.puzzleNumber(number)}${started ? `, ${t.dayStates.started}` : ''}</span></button>`;
  };
  $('free').innerHTML = `<h2 id="free-title">${t.free}</h2>
    <p>${t.freeNote}</p>
    <div class="levels">${Object.entries(LEVELS).map(row).join('')}</div>
    <form method="dialog">${puzzle.free ? `<button id="to-today" class="main">${t.toToday}</button>` : ''}<button>${t.closeCalendar}</button></form>`;
  if (puzzle.free) $('to-today').onclick = () => open(today);
  if (!$('free').open) $('free').showModal();
}

/* Every style shows Kevin at his desk. */
async function showStyles() {
  const all = await Promise.all(STYLES.map(loadStyle));
  const samples = STYLES.flatMap((id, i) => (all[i].id === id ? [all[i]] : []));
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
    save('theme', e.target.value);
    setTheme(e.target.value);
    wear(style);
  };
  $('styles').onclick = (e) => {
    const id = e.target.closest('[data-style-id]')?.dataset.styleId;
    if (!id) return;
    style = samples.find((sample) => sample.id === id);
    save('style', id);
    wear(style);
    $('styles').close();
    render();
  };
  if (!$('styles').open) $('styles').showModal();
}

function streak() {
  const solved = (day) => load(dayKey(day))?.onTime;
  let day = solved(today) ? today : addDays(today, -1);
  let n = 0;
  for (; solved(day); day = addDays(day, -1)) n++;
  return n;
}

function shareText() {
  const faces = game.results.map((r) => r.map((ok) => (ok ? '🙂' : '😤')).join(''));
  const head = t.shareText(
    puzzle.number,
    puzzle.free ? `${t.free}: ${t.levels[puzzle.free]}` : t.week[weekday(puzzle.day)],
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
  const mood = (p) => (moodOf(p) === 'sad' ? 'sad' : 'cheer');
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
  const facts = [
    [t.time, clock(game.seconds)],
    [t.attempts, game.results.length],
    [t.hints, game.hints],
    ...(puzzle.free ? [] : [[t.streak, streak()]]),
  ];
  $('won').innerHTML = `${team}
    <h2>${t.wonTitle}</h2>
    <p>${wonText()}</p>
    <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <textarea id="result" readonly rows="${Math.min(game.results.length, 6) + 2}" aria-label="${t.share}">${shareText()}</textarea>
    <form method="dialog"><button type="button" id="copy" class="main">${t.share}</button><button type="button" id="play-on">${puzzle.free ? t.followingFree : t.playOn}</button><button>${t.look}</button></form>`;
  $('play-on').onclick = () => {
    $('won').close();
    playOn();
  };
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

let drag = null;
let dragged = false;

document.addEventListener('pointerdown', (e) => {
  dragged = false;
  const from = e.target.closest?.('[data-drag]');
  if (!from || e.button || game.won || game.fixed.includes(from.dataset.drag)) return;
  drag = { who: from.dataset.drag, x: e.clientX, y: e.clientY, id: e.pointerId, ghost: null };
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
const endDrag = (e, drop) => {
  if (!drag || e.pointerId !== drag.id) return;
  const { who, ghost } = drag;
  drag = null;
  if (!ghost) return;
  ghost.remove();
  for (const el of document.querySelectorAll('.over')) el.classList.remove('over');
  if (!drop) return;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const cell = target?.closest('[data-cell]');
  if (cell) change(() => seat(who, +cell.dataset.cell));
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
  const cell = e.target.closest('[data-cell]');
  const who = e.target.closest('[data-who]');
  if (cell) {
    message = '';
    tapDesk(+cell.dataset.cell);
  } else if (who) {
    message = '';
    tapPerson(who.dataset.who);
  } else if (e.target.closest('#tray') && selected) change(() => seat(selected));
});
$('wishes').addEventListener('change', (e) => {
  const i = +e.target.dataset.wish;
  game.ticks = e.target.checked ? [...game.ticks, i] : game.ticks.filter((x) => x !== i);
  e.target.closest('label').classList.toggle('ticked', e.target.checked);
  persist();
  showRows(puzzle.wishes[i]);
});

$('previous').onclick = () => step(-1);
$('following').onclick = () => step(1);
$('open-calendar').onclick = () => (puzzle.free ? showLevels() : openCalendar());
$('more').onclick = playOn;
$('free').onclick = (e) => {
  const button = e.target.closest('[data-level]');
  if (!button) return;
  $('free').close();
  openFree(button.dataset.level, +button.dataset.number);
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
  game.seats = JSON.parse(undo.pop());
  broken = [];
  message = '';
  if (game.clue?.solved) game.clue = null;
  selected = null;
  persist();
  render();
};
$('reset').onclick = () =>
  change(() => {
    for (const p of puzzle.staff) if (!game.fixed.includes(p)) delete game.seats[p];
  });
$('hint').onclick = hint;
$('check').onclick = () => (game.won ? showWon() : check());

/* An installed app can stay open for days. A new day brings its puzzle, but never interrupts one. */
function checkDay() {
  const now = localDay();
  if (now === today) return;
  const wasToday = puzzle.free || puzzle.day === today;
  const idle = game.won || !Object.keys(game.seats).length;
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
  const ignore = (e) => {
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
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  openLink();
});
wear(style);
openLink();
/* The intro (public/softcap-splash.js) lies on top of the game until it is `done`. */
if (softCapSplash.active) ignoreHeldKey();
if (!load('seenRules')) softCapSplash.done.then(showWelcome);
