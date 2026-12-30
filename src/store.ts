/* Saves in this browser. Without storage the game still runs, it only forgets. */
import type { Notes, Step } from './hints.ts';
import type { Person, Seats } from './rules.ts';

const PREFIX = 'not-next-to-kevin.';
const memory: Record<string, unknown> = {};

/* The progress in one puzzle.
   seats: { person: cell }, fixed: people placed by a hint, ticks: numbers of ticked wishes,
   hints: how many were asked for, clue: the last one, a step from hints.ts that is `solved` or not,
   notes: { person: desks left after a hint }, marks: { person: desks the player has noted }, openShown: the open wish is known from a hint,
   results: one list of true/false per check, one entry per wish,
   onTime: the daily puzzle was solved on its own day */
export interface Game {
  seats: Seats;
  fixed: Person[];
  ticks: number[];
  hints: number;
  clue: (Step & { solved?: boolean }) | null;
  notes: Notes;
  marks: Notes;
  openShown: boolean;
  results: boolean[][];
  seconds: number;
  won: boolean;
  onTime?: boolean;
}

/* Whatever is saved there. It can be of an older version or broken. */
export function load(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null') ?? memory[key];
  } catch {
    return memory[key];
  }
}
export function save(key: string, value: unknown) {
  memory[key] = value;
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* full or blocked */
  }
}
/* id: a day or the id of a free puzzle. Its puzzle never changes, so neither does the key. */
export const dayKey = (id: string) => `v1.${id}`;
/* The ids of all puzzles with a save */
export function savedIds() {
  const keys = new Set(Object.keys(memory));
  try {
    for (const key of Object.keys(localStorage))
      if (key.startsWith(PREFIX)) keys.add(key.slice(PREFIX.length));
  } catch {
    /* blocked */
  }
  const start = dayKey('');
  return [...keys]
    .filter((key) => key.startsWith(start))
    .map((key) => key.slice(start.length))
    .sort();
}
/* Anything that is no object is as good as nothing saved. Games of older versions lack some fields. */
export function loadGame(id: string): Partial<Game> | undefined {
  const game = load(dayKey(id));
  return typeof game === 'object' && game !== null ? game : undefined;
}
/* Whether somebody has a desk or a note, so that there is something to go on with */
export const isStarted = (game?: Partial<Game>) =>
  Object.keys(game?.seats ?? {}).length + Object.keys(game?.marks ?? {}).length > 0;
/* Saves have either the number of hints or only the people placed by one. */
export const hintsIn = (game: Partial<Game>) => game.hints ?? game.fixed?.length ?? 0;
