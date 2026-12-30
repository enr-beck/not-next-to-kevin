/* Takes the progress to another device: packs all saves into a code, and merges such a code with what
   is already saved here. There is no server, the player carries the code over. */
import { FIRST_DAY, LEVELS, isDay, parseFree, type Level } from './puzzle.ts';
import { PEOPLE, type Person, type Seats } from './rules.ts';
import { languages, type Texts } from './lang/index.ts';
import { dayKey, load, loadGame, save, savedIds, type Game } from './store.ts';

/* Names the format. A code that this version could not read needs another number. */
const PREFIX = 'KEVIN1-';
/* Only taken over where the player has not chosen anything yet */
const SETTINGS = {
  language: languages,
  theme: languages.en.themes,
  style: languages.en.styles,
};

/* What a code consists of, as JSON before it is compressed. results: one text of 0 and 1 per check */
type PackedGame = Partial<Omit<Game, 'results'>> & { results?: string[] };
interface Progress {
  games: Record<string, PackedGame>;
  free: Partial<Record<Level, number>>;
  settings: Record<string, string>;
}

/* --- Reading. A code can come from anyone, so nothing in it is taken over unseen. --- */

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const whole = (x: unknown): x is number => Number.isSafeInteger(x) && (x as number) >= 0;
const isPerson = (x: unknown): x is Person => PEOPLE.includes(x as Person);
const isId = (id: string) =>
  !!parseFree(id) || (/^\d{4}-\d\d-\d\d$/.test(id) && isDay(id) && id >= FIRST_DAY);

function packNotes(notes: unknown) {
  const packed: Game['notes'] = {};
  for (const [p, desks] of Object.entries(isObject(notes) ? notes : {}))
    if (isPerson(p) && list(desks).length) packed[p] = list(desks).filter(whole);
  return Object.keys(packed).length ? packed : null;
}

/* Leaves out everything that is empty, and what a solved puzzle does not need: its seats are the
   solution. That keeps the code short. The last hint stays behind, a new one shows the same. */
function pack(game: Record<string, unknown>): PackedGame | null {
  /* Saves of older versions only know the people placed by hints. */
  const hints = whole(game.hints) ? game.hints : list(game.fixed).length;
  const results = list(game.results)
    .map((r) => (typeof r === 'string' ? r : list(r).map(Number).join('')))
    .filter((r) => /^[01]{1,99}$/.test(r));
  const packed: PackedGame = {
    ...(whole(game.seconds) && game.seconds && { seconds: game.seconds }),
    ...(hints && { hints }),
    ...(results.length && { results }),
  };
  if (game.won === true)
    return { won: true, ...(game.onTime === true && { onTime: true }), ...packed };

  const seats: Seats = {};
  for (const [p, cell] of Object.entries(isObject(game.seats) ? game.seats : {}))
    if (isPerson(p) && whole(cell) && !Object.values(seats).includes(cell)) seats[p] = cell;
  const notes = packNotes(game.notes);
  const marks = packNotes(game.marks);
  const fixed = list(game.fixed).filter((p): p is Person => isPerson(p) && p in seats);
  const ticks = list(game.ticks).filter(whole);
  const seated = Object.keys(seats).length;
  /* Only looked at, but not started */
  if (!seated && !marks && !ticks.length && !hints && !results.length) return null;
  return {
    ...packed,
    ...(seated && { seats }),
    ...(fixed.length && { fixed }),
    ...(ticks.length && { ticks }),
    ...(notes && { notes }),
    ...(marks && { marks }),
    ...(game.openShown === true && { openShown: true }),
  };
}

function check(data: unknown): Progress {
  const { games, free, settings }: Record<string, unknown> = isObject(data) ? data : {};
  const progress: Progress = { games: {}, free: {}, settings: {} };
  for (const [id, game] of Object.entries(isObject(games) ? games : {})) {
    const packed = isId(id) && isObject(game) && pack(game);
    if (packed) progress.games[id] = packed;
  }
  for (const level of Object.keys(LEVELS) as Level[]) {
    const number = isObject(free) && free[level];
    if (whole(number) && number > 0 && number < 1e6) progress.free[level] = number;
  }
  for (const [key, choices] of Object.entries(SETTINGS)) {
    const value = isObject(settings) && settings[key];
    if (typeof value === 'string' && Object.hasOwn(choices, value)) progress.settings[key] = value;
  }
  return progress;
}

/* --- The code --- */

const through = async (bytes: BlobPart, stream: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

/* Empty if there is nothing to take along yet */
export async function writeCode() {
  const progress = check({
    games: Object.fromEntries(savedIds().map((id) => [id, loadGame(id)])),
    free: load('free'),
    settings: Object.fromEntries(Object.keys(SETTINGS).map((key) => [key, load(key)])),
  });
  if (!Object.keys(progress.games).length) return '';
  const bytes = await through(JSON.stringify(progress), new CompressionStream('deflate'));
  return PREFIX + btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replace(/=/g, '');
}

/* Null if it is no code or not all of it. The compressed data ends with a checksum. */
export async function readCode(text: string): Promise<Progress | null> {
  /* Mail and messengers may break the line. */
  const code = text.replace(/[\s\u200b\ufeff]/g, '');
  if (!code.startsWith(PREFIX)) return null;
  try {
    const bytes = Uint8Array.from(atob(code.slice(PREFIX.length)), (c) => c.charCodeAt(0));
    const json = await through(bytes, new DecompressionStream('deflate'));
    return check(JSON.parse(new TextDecoder().decode(json)));
  } catch {
    return null;
  }
}

/* --- Merging --- */

/* Solved is better than started, on its own day better than later, then fewer hints and less time
   count. Of two started ones, the one with more people at a desk is better. Both devices come to
   the same result, whichever gets the code of the other. */
const rank = (game: PackedGame) =>
  game.won
    ? [1, game.onTime ? 1 : 0, -(game.hints ?? 0), -(game.seconds ?? 0)]
    : [0, Object.keys(game.seats ?? {}).length];
function isBetter(game: PackedGame, than: PackedGame) {
  const [a, b] = [rank(game), rank(than)];
  const i = a.findIndex((n, j) => n !== b[j]);
  return i >= 0 && a[i]! > b[i]!;
}

/* Saves what is better than here, and returns the number of these puzzles. */
export function merge({ games, free, settings }: Progress) {
  let taken = 0;
  for (const [id, game] of Object.entries(games)) {
    const saved = loadGame(id);
    const here = saved && pack(saved as Record<string, unknown>);
    if (here && !isBetter(game, here)) continue;
    const results = game.results?.map((r) => [...r].map((x) => x === '1')) ?? [];
    save(dayKey(id), { ...game, results });
    taken++;
  }
  const numbers = check({ free: load('free') }).free;
  for (const level of Object.keys(free) as Level[])
    numbers[level] = Math.max(free[level]!, numbers[level] ?? 1);
  if (Object.keys(free).length) save('free', numbers);
  for (const [key, value] of Object.entries(settings)) if (!load(key)) save(key, value);
  return taken;
}

/* --- Dialog --- */

/* code: from `writeCode`, message: what to say below, take: merges a pasted code and returns false if
   it is none */
interface TransferOptions {
  t: Texts;
  code: string;
  message?: string;
  take: (text: string) => Promise<boolean>;
}
export function showTransfer({
  t: { transfer: t, copied, closeCalendar },
  code,
  message,
  take,
}: TransferOptions) {
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const dialog = $<HTMLDialogElement>('transfer');
  const field = 'rows="2" spellcheck="false" autocapitalize="off" autocomplete="off"';
  const give = `<p>${t.give}</p>
    <textarea id="code" readonly ${field} aria-label="${t.code}">${code}</textarea>
    <button type="button" id="copy-code" class="main">${t.copy}</button>`;
  dialog.innerHTML = `<h2 id="transfer-title" tabindex="-1" autofocus>${t.title}</h2>
    ${code && give}
    <p>${t.take}</p>
    <textarea id="pasted" ${field} aria-label="${t.paste}" placeholder="${t.paste}"></textarea>
    <button type="button" id="take-code" ${code ? '' : 'class="main"'}>${t.accept}</button>
    <p id="transfer-status" role="status"></p>
    <form method="dialog"><button>${closeCalendar}</button></form>`;
  const say = (text: string) => {
    $('transfer-status').textContent = text;
    $('transfer-status').scrollIntoView({ block: 'nearest' });
  };
  if (code)
    $('copy-code').onclick = async () => {
      $<HTMLTextAreaElement>('code').select();
      try {
        await navigator.clipboard.writeText(code);
        $('copy-code').textContent = copied;
      } catch {
        /* The code stays selected, so it can be copied by hand. */
      }
    };
  $('take-code').onclick = async () => {
    const { value } = $<HTMLTextAreaElement>('pasted');
    if (!(await take(value))) say(t.wrong);
  };
  if (!dialog.open) dialog.showModal();
  /* Only what changes in the open dialog is read out. */
  if (message) say(message);
}
