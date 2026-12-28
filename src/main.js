import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import './style.css';
import { desk, objects, person } from './art.js';
import { clock, showCalendar } from './calendar.js';
import { languages } from './lang/index.js';
import { FIRST_DAY, addDays, localDay, puzzleOf, weekday } from './puzzle.js';
import { fulfilled, involved } from './rules.js';
import { startServiceWorker } from './pwa.js';
import { dayKey, load, save } from './store.js';

const $ = (id) => document.getElementById(id);
let today = localDay();

let language = languages[load('language')]
  ? load('language')
  : navigator.language?.startsWith('de')
    ? 'de'
    : 'en';
let t = languages[language];
let puzzle;
/* seats: { person: cell }, fixed: people placed by a hint, ticks: numbers of ticked wishes,
   results: one list of true/false per check, one entry per wish */
let game;
let undo = [];
let selected = null;
let broken = [];
let message = '';

const fresh = () => ({ seats: {}, fixed: [], ticks: [], results: [], seconds: 0, won: false });
const persist = () => save(dayKey(puzzle.day), game);
const at = (cell) => puzzle.staff.find((p) => game.seats[p] === cell);
const waiting = () => puzzle.staff.filter((p) => game.seats[p] === undefined);
const name = (p) => t.names[p];

function open(day) {
  puzzle = puzzleOf(day);
  game = { ...fresh(), ...load(dayKey(day)) };
  undo = [];
  selected = null;
  message = '';
  broken = game.won ? unfulfilled() : [];
  render();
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
    game.onTime = puzzle.day === today;
    message = puzzle.open ? t.wonOpen(name(puzzle.wishes[broken[0]].who)) : t.won;
  } else {
    message = puzzle.open ? t.wrongOpen(broken.length) : t.wrong(broken.length);
  }
  selected = null;
  persist();
  render();
  if (game.won) showWon();
}

function hint() {
  const who = puzzle.hints.find((p) => !game.fixed.includes(p));
  if (game.won || !who) return;
  change(() => {
    seat(who, puzzle.seats[who]);
    game.fixed.push(who);
  });
  /* Undo must not bring back a seating without the hint. */
  undo = [];
  message = t.hinted(name(who));
  renderStatus();
  $('undo').disabled = true;
}

/* --- Drawing --- */

const moodOf = (p) => {
  if (broken.some((i) => puzzle.wishes[i].who === p)) return 'sad';
  return game.won ? 'happy' : 'calm';
};

function wishText(w) {
  return t.wishes[w.type](
    involved(w).map((p) => `<b>${name(p)}</b>`),
    w,
  );
}

function renderStatus() {
  const text = message
    ? message
    : selected
      ? t.place(name(selected))
      : waiting().length
        ? t.pick
        : t.allSeated;
  $('status').textContent = text;
}

function render() {
  /* Rebuilding the buttons would lose the keyboard focus. */
  const focus = document.activeElement?.dataset;
  const again = focus?.cell
    ? `[data-cell="${focus.cell}"]`
    : focus?.who && `[data-who="${focus.who}"]`;

  document.documentElement.lang = language;
  document.title = t.title;
  $('title').textContent = t.title;
  const manifest = `./manifest.${language}.webmanifest`;
  if ($('manifest').getAttribute('href') !== manifest) $('manifest').href = manifest;
  $('update').firstElementChild.textContent = t.newVersion;
  $('reload').textContent = t.reload;
  $('help').textContent = t.rules;
  $('language').textContent =
    t === languages.de ? languages.en.languageName : languages.de.languageName;
  $('language').lang = language === 'de' ? 'en' : 'de';
  $('weekday').textContent = `${t.week[weekday(puzzle.day)]}, ${t.date(puzzle.day)}`;
  $('about').innerHTML =
    `${t.puzzleNumber(puzzle.number)}<i role="img" aria-label="${t.stars(puzzle.stars)}">` +
    `${[1, 2, 3, 4, 5].map((n) => `<svg viewBox="0 0 12 12" class="${n <= puzzle.stars ? 'on' : ''}"><circle cx="6" cy="6" r="4.5"/></svg>`).join('')}</i>`;
  $('calendar-icon').ariaLabel = t.calendar;
  $('previous').ariaLabel = t.previous;
  $('previous').disabled = puzzle.day <= FIRST_DAY;
  $('following').ariaLabel = t.following;
  $('following').disabled = puzzle.day >= today;

  const { cols, cells } = puzzle.room;
  $('windows').innerHTML = Array(cols).fill('<span></span>').join('');
  $('windows').ariaLabel = t.window;
  $('plan').ariaLabel = t.plan;
  $('plan').style.setProperty('--cols', cols);
  $('windows').style.setProperty('--cols', cols);
  $('plan').innerHTML = cells
    .map((kind, i) => {
      if (kind === 'gap') return '<div class="gap"></div>';
      if (kind !== 'desk')
        return `<div class="object">${objects[kind]}<span>${t.objects[kind]}</span></div>`;
      const p = at(i);
      const r = Math.floor(i / cols) + 1;
      const c = (i % cols) + 1;
      const classes = [
        'desk',
        p && 'taken',
        p && p === selected && 'selected',
        p && game.fixed.includes(p) && 'fixed',
      ];
      return `<button type="button" class="${classes.filter(Boolean).join(' ')}" data-cell="${i}" ${p ? `data-drag="${p}"` : ''}
        aria-label="${p ? t.takenDesk(name(p), r, c) : t.emptyDesk(r, c)}" aria-pressed="${!!p && p === selected}">
        ${p ? person(p, moodOf(p)) : ''}${desk}${p ? `<span>${name(p)}</span>` : ''}</button>`;
    })
    .join('');

  $('tray').innerHTML = waiting()
    .map(
      (p) =>
        `<button type="button" data-who="${p}" data-drag="${p}" class="${p === selected ? 'selected' : ''}" aria-pressed="${p === selected}">${person(p)}<span>${name(p)}</span></button>`,
    )
    .join('');
  $('tray').hidden = !waiting().length;
  $('desktop').classList.toggle('placing', !!selected);
  renderStatus();

  for (const id of ['undo', 'reset', 'hint', 'check']) $(id).textContent = t[id];
  $('undo').disabled = game.won || !undo.length;
  $('reset').disabled = game.won || waiting().length === puzzle.staff.length - game.fixed.length;
  $('hint').disabled = game.won || game.fixed.length === puzzle.staff.length;
  $('check').disabled = !game.won && waiting().length > 0;
  if (game.won) $('check').textContent = t.share;

  $('wishes-title').textContent = t.wishesTitle;
  $('task').textContent = puzzle.open ? t.openTask : t.task;
  $('task').className = puzzle.open ? 'open' : '';
  $('wishes').innerHTML = puzzle.staff
    .map((p) => {
      const mine = puzzle.wishes.flatMap((w, i) => (w.who === p ? [[w, i]] : []));
      return `<li class="${p === selected ? 'selected' : ''}">
        <button type="button" class="face" data-who="${p}" aria-pressed="${p === selected}">${person(p, moodOf(p))}<span><b>${name(p)}</b>${t.jobs[p]}</span></button>
        ${mine
          .map(
            ([
              w,
              i,
            ]) => `<label class="${game.ticks.includes(i) ? 'ticked' : ''} ${broken.includes(i) ? 'broken' : ''}">
          <input type="checkbox" id="wish-${i}" data-wish="${i}" aria-label="${t.tick}" ${game.ticks.includes(i) ? 'checked' : ''} />
          <span>${wishText(w)} <i>${t.jokes[w.type][w.line]}</i></span></label>`,
          )
          .join('')}</li>`;
    })
    .join('');
  if (again) document.querySelector(again)?.focus({ preventScroll: true });
}

/* --- Dialogs --- */

function showRules() {
  $('rules').innerHTML = `<h2>${t.rules}</h2><ul>${t.help.map((x) => `<li>${x}</li>`).join('')}</ul>
    <form method="dialog"><button class="main">${t.close}</button></form>`;
  $('rules').showModal();
  save('seenRules', true);
}

const openCalendar = () => showCalendar({ t, today, current: puzzle.day, open });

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
    t.week[weekday(puzzle.day)],
    clock(game.seconds),
    game.results.length,
    game.fixed.length,
  );
  /* Inside another page the address would be of no use to anyone. */
  const link =
    window.top === window && location.protocol === 'https:' ? [location.href.split('#')[0]] : [];
  return [head, ...faces.slice(-6), ...link].join('\n');
}

function showWon() {
  const facts = [
    [t.time, clock(game.seconds)],
    [t.attempts, game.results.length],
    [t.hints, game.fixed.length],
    [t.streak, streak()],
  ];
  $('won').innerHTML =
    `<div class="team">${puzzle.staff.map((p) => person(p, moodOf(p))).join('')}</div>
    <h2>${t.wonTitle}</h2>
    <p>${puzzle.open ? t.wonOpen(name(puzzle.wishes[broken[0]].who)) : t.won}</p>
    <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <textarea id="result" readonly rows="${Math.min(game.results.length, 6) + 2}" aria-label="${t.share}">${shareText()}</textarea>
    <form method="dialog"><button type="button" id="copy" class="main">${t.share}</button><button>${t.look}</button></form>`;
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
    drag.ghost.innerHTML = person(drag.who);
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
});

$('previous').onclick = () => open(addDays(puzzle.day, -1));
$('following').onclick = () => open(addDays(puzzle.day, 1));
$('open-calendar').onclick = openCalendar;
$('help').onclick = showRules;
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
  const wasToday = puzzle.day === today;
  const idle = game.won || !Object.keys(game.seats).length;
  today = now;
  if (wasToday && idle && !document.querySelector('dialog[open]')) open(today);
  else render();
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

/* Time only runs while the page is visible and no dialog is open. */
setInterval(() => {
  if (!document.hidden) checkDay();
  if (game.won || document.hidden || document.querySelector('dialog[open]')) return;
  game.seconds++;
  if (game.seconds % 5 === 0) persist();
}, 1000);

open(today < FIRST_DAY ? FIRST_DAY : today);
if (!load('seenRules')) showRules();
