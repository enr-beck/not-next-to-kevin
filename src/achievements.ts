/* Achievements: small awards for the daily puzzles, and the overview of them. Everything comes from
   the saved games, so that past days count as well and there is nothing else to save. */
import { person, type Mood } from './art.ts';
import type { Texts } from './lang/index.ts';
import { FIRST_DAY, addDays, planOf, puzzleOf, weekday } from './puzzle.ts';
import { adjacent, type Person } from './rules.ts';
import { hintsIn, loadGame } from './store.ts';

const ALL = 20;
/* need: how often or how many. This must never get harder, or players would lose what they have.
   That is why ALL stays at 20 even if more people join the office.
   who: whose face is on it */
export const ACHIEVEMENTS = [
  { id: 'first', need: 1, who: 'ingrid' },
  { id: 'regular', need: 25, who: 'horst' },
  { id: 'hundred', need: 100, who: 'juergen' },
  { id: 'streak', need: 7, who: 'gisela' },
  { id: 'noHints', need: 7, who: 'yusuf' },
  { id: 'firstTry', need: 10, who: 'svetlana' },
  { id: 'fast', need: 1, who: 'bjoern' },
  { id: 'saturday', need: 1, who: 'mei' },
  { id: 'open', need: 5, who: 'olaf' },
  { id: 'nearlyAlone', need: 1, who: 'kevin' },
  { id: 'crowd', need: 1, who: 'timo' },
  { id: 'everyone', need: ALL, who: 'chantal' },
] as const satisfies { id: string; need: number; who: Person }[];
export type AchievementId = (typeof ACHIEVEMENTS)[number]['id'];
const FAST = 180;

/* Who is in the puzzle of a day, and how many of them sit next to Kevin in the end. That is at least
   one, because no desk stands alone. Computing a puzzle takes a moment, so it only happens once. */
const known = new Map<string, { staff: Person[]; beside: number }>();
function solutionOf(day: string) {
  let found = known.get(day);
  if (!found) {
    const { staff, seats, room } = puzzleOf(day);
    const beside = staff.filter((p) => adjacent(seats[p]!, seats.kevin!, room.cols)).length;
    known.set(day, (found = { staff, beside }));
  }
  return found;
}

/* have: how much of `need` is done, never more than that */
export function achievements(today: string) {
  const have = Object.fromEntries(ACHIEVEMENTS.map(({ id }) => [id, 0])) as Record<
    AchievementId,
    number
  >;
  const met = new Set<string>();
  let onTime = 0;
  let noHints = 0;
  for (let day = FIRST_DAY; day <= today; day = addDays(day, 1)) {
    const game = loadGame(day);
    const alone = !!game?.won && !hintsIn(game);
    onTime = game?.onTime ? onTime + 1 : 0;
    noHints = alone ? noHints + 1 : 0;
    have.streak = Math.max(have.streak, onTime);
    have.noHints = Math.max(have.noHints, noHints);
    if (!game?.won) continue;
    have.first++;
    have.regular++;
    have.hundred++;
    if (game.results?.length === 1) have.firstTry++;
    if (alone && game.seconds! < FAST) have.fast++;
    if (alone && weekday(day) === 5) have.saturday++;
    if (planOf(day).open) have.open++;
    /* A solved game may come without its seats, they are in the puzzle as well. */
    if (met.size < ALL) {
      const seated = Object.keys(game.seats ?? {});
      for (const p of seated.length ? seated : solutionOf(day).staff) met.add(p);
    }
    if (have.nearlyAlone && have.crowd) continue;
    const n = solutionOf(day).beside;
    if (n === 1) have.nearlyAlone++;
    if (n >= 3) have.crowd++;
  }
  have.everyone = met.size;
  return ACHIEVEMENTS.map((a) => ({ ...a, have: Math.min(have[a.id], a.need) }));
}
export const earned = (today: string) =>
  achievements(today).flatMap(({ id, have, need }) => (have === need ? [id] : []));

/* draw: draws someone in the chosen art style */
interface OverviewOptions {
  t: Texts;
  today: string;
  draw: (svg: string) => string;
}
export function showAchievements({ t, today, draw }: OverviewOptions) {
  const dialog = document.getElementById('achievements') as HTMLDialogElement;
  const list = achievements(today);
  const isDone = ({ have, need }: (typeof list)[number]) => have === need;
  /* What is earned comes first. */
  const all = [...list.filter(isDone), ...list.filter((a) => !isDone(a))];
  const done = list.filter(isDone).length;
  const card = ({ id, who, have, need }: (typeof all)[number]) => {
    const { title, text } = t.achievements.list[id];
    const mood: Mood = have === need ? 'happy' : 'calm';
    const state =
      have === need
        ? `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l3 3 5-7" /></svg>${t.achievements.done}`
        : need > 1
          ? t.achievements.progress(have, need)
          : '';
    return `<li data-achievement="${id}" class="${have === need ? 'earned' : ''}">${draw(person(who, mood))}
      <div><h3>${title}</h3><p>${text}</p>${state && `<p class="state">${state}</p>`}</div></li>`;
  };
  dialog.innerHTML = `<h2 id="achievements-title">${t.achievements.title}</h2>
    <p>${t.achievements.count(done, all.length)} ${t.achievements.note}</p>
    <ul id="awards" tabindex="0" aria-labelledby="achievements-title">${all.map(card).join('')}</ul>
    <form method="dialog"><button class="main">${t.closeCalendar}</button></form>`;
  if (!dialog.open) dialog.showModal();
}
