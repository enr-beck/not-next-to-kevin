/* The calendar: all days of a month with their state, and statistics over all days so far. */
import { FIRST_DAY, addDays, weekday } from './puzzle.js';
import { dayKey, load } from './store.js';

const $ = (id) => document.getElementById(id);
const monthOf = (day) => day.slice(0, 7);

export const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function stateOf(day) {
  const game = load(dayKey(day));
  if (game?.won) return 'solved';
  return Object.keys(game?.seats ?? {}).length ? 'started' : 'unsolved';
}

/* best: seconds of the fastest day without a hint, or undefined.
   longest: most days in a row that were solved on their own day. */
export function statistics(today) {
  let solved = 0;
  let best;
  let row = 0;
  let longest = 0;
  for (let day = FIRST_DAY; day <= today; day = addDays(day, 1)) {
    const game = load(dayKey(day));
    row = game?.onTime ? row + 1 : 0;
    longest = Math.max(longest, row);
    if (!game?.won) continue;
    solved++;
    /* Saves have either the number of hints or only the people placed by one. */
    const hints = game.hints ?? game.fixed?.length ?? 0;
    if (!hints) best = Math.min(best ?? Infinity, game.seconds);
  }
  return { solved, best, longest };
}

const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" /></svg>`;
const marks = {
  solved: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l3 3 5-7" /></svg>',
  started:
    '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h.01M6 6h.01M10 6h.01" /></svg>',
  unsolved: '',
};

/* t: texts, today: the last day that can be played, current: the day on the plan, open: opens a day */
export function showCalendar({ t, today, current, open }) {
  const dialog = $('calendar');
  const { solved, best, longest } = statistics(today);
  const facts = [
    [t.solvedDays, solved],
    [t.best, best === undefined ? '–' : clock(best)],
    [t.longest, longest],
  ];
  dialog.innerHTML = `<div class="month">
      <button type="button" id="month-previous" aria-label="${t.previousMonth}">${arrow('M15 5l-7 7 7 7')}</button>
      <h2 id="month" aria-live="polite"></h2>
      <button type="button" id="month-following" aria-label="${t.followingMonth}">${arrow('M9 5l7 7-7 7')}</button>
    </div>
    <div class="days" aria-hidden="true">${t.week.map((name) => `<span>${name.slice(0, 2)}</span>`).join('')}</div>
    <div class="days" id="days"></div>
    <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <p class="note">${t.statisticsNote}</p>
    <form method="dialog"><button class="main">${t.closeCalendar}</button></form>`;

  let month = monthOf(current);
  const draw = () => {
    const first = `${month}-01`;
    const days = [];
    for (let day = first; monthOf(day) === month; day = addDays(day, 1)) days.push(day);
    $('month').textContent = t.month(first);
    $('month-previous').disabled = month <= monthOf(FIRST_DAY);
    $('month-following').disabled = month >= monthOf(today);
    $('days').innerHTML = days
      .map((day) => {
        const playable = day >= FIRST_DAY && day <= today;
        const state = playable ? stateOf(day) : 'unsolved';
        const label = [t.week[weekday(day)], t.date(day), playable && t.dayStates[state]];
        const attributes = [
          `class="${state} ${day === today ? 'today' : ''}"`,
          `aria-label="${label.filter(Boolean).join(', ')}"`,
          day === first && `style="grid-column: ${weekday(day) + 1}"`,
          day === current && 'aria-current="true" autofocus',
          !playable && 'disabled',
        ];
        return `<button type="button" data-day="${day}" ${attributes.filter(Boolean).join(' ')}>${+day.slice(8)}${marks[state]}</button>`;
      })
      .join('');
  };
  $('month-previous').onclick = () => {
    month = monthOf(addDays(`${month}-01`, -1));
    draw();
  };
  $('month-following').onclick = () => {
    month = monthOf(addDays(`${month}-01`, 31));
    draw();
  };
  $('days').onclick = (e) => {
    const day = e.target.closest('[data-day]')?.dataset.day;
    if (!day) return;
    dialog.close();
    if (day !== current) open(day);
  };
  draw();
  if (!dialog.open) dialog.showModal();
}
