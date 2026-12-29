/* Explains the next step: which wishes to look at, and what follows from them. This only reads a
   puzzle, so changes here never change past puzzles. */
import { fulfilled, holds, involved, type Person, type Room, type Wish } from './rules.ts';
import type { BasicPuzzle } from './puzzle.ts';
import { picks } from './solver.ts';

/* { person: the only desks possible } */
export type Notes = Partial<Record<Person, number[]>>;
/* See `nextStep` */
export type Step = { wishes: number[]; seated: Person[]; noted: Person[] } & (
  { who: Person; desks: number[] } | { who?: undefined; desks?: undefined }
);

/* More wishes than this at once are too many to think about. Ruling out some desks has to be easier
   than finding the only one. */
const MOST_WISHES = 4;
const MOST_TO_NARROW = 3;
/* With this many open notes the next step finds a desk, even if that takes many wishes. */
const MOST_NOTES = 3;

const desksOf = (room: Room) => room.cells.flatMap((c, i) => (c === 'desk' ? [i] : []));
const everyone = (wishes: Wish[]) => [...new Set(wishes.flatMap(involved))];

const peopleIn = (facts: Notes) => Object.keys(facts) as Person[];

/* facts: { person: the only desks possible }. With one desk, that person sits there for sure.
   Is there a seating that agrees with the facts and fulfils all of `wishes`? People who are in none
   of them fit in somehow, because there are as many desks as people. */
function possible(room: Room, facts: Notes, wishes: Wish[]) {
  const all = desksOf(room);
  const options = (p: Person) => facts[p] ?? all;
  const certain = peopleIn(facts).filter((p) => facts[p]!.length === 1);
  const people = [...new Set([...certain, ...everyone(wishes)])].sort(
    (a, b) => options(a).length - options(b).length,
  );
  /* A wish is checked as soon as the last person in it sits. */
  const due: [Wish, number[]][][] = people.map(() => []);
  for (const w of wishes) {
    const who = involved(w).map((p) => people.indexOf(p));
    due[Math.max(...who)]!.push([w, who]);
  }
  const at: number[] = [];
  const place = (n: number): boolean =>
    n === people.length ||
    options(people[n]!).some((desk) => {
      if (at.indexOf(desk) >= 0 && at.indexOf(desk) < n) return false;
      at[n] = desk;
      const fine = due[n]!.every(([w, who]) =>
        holds(
          w,
          who.map((i) => at[i]!),
          room,
        ),
      );
      return fine && place(n + 1);
    });
  return place(0);
}

/* Leaves out every item that is not needed for `enough` to stay true. */
const needed = <T>(list: T[], enough: (rest: T[]) => boolean) =>
  list.reduce((rest, x) => {
    const without = rest.filter((y) => y !== x);
    return enough(without) ? without : rest;
  }, list);

/* The number of the wish that stays open on some days, otherwise -1. */
export const openWish = (puzzle: BasicPuzzle) =>
  puzzle.wishes.findIndex((w) => !fulfilled(w, puzzle.seats, puzzle.room));

/* What to think about next, or undefined if everyone sits.
   sure: people who already sit at the right desk, notes: desks from earlier steps, like facts,
   openShown: the player already knows the open wish.
   The step is { who, desks, wishes, seated, noted }: the wishes with these numbers leave only `desks`
   for `who`. For that you also need to know that `seated` sit right, and the notes about `noted`.
   Without `who`, the wishes contradict each other, so the open one is among them. */
export function nextStep(
  puzzle: BasicPuzzle,
  sure: Person[],
  notes: Notes = {},
  openShown = false,
): Step | undefined {
  const { room, seats } = puzzle;
  const facts: Notes = { ...notes, ...Object.fromEntries(sure.map((p) => [p, [seats[p]!]])) };
  const targets = puzzle.staff.filter((p) => !sure.includes(p));
  if (!targets.length) return undefined;
  const open = openWish(puzzle);
  const wishesOf = (list: number[]) => list.map((i) => puzzle.wishes[i]!);
  /* Either both `who` and `desks` or none of them */
  const step = (list: number[], who?: Person, desks?: number[]) => {
    /* Nobody else can sit at a desk that is ruled out for `who`. */
    const rest = desksOf(room).filter((d) => !desks?.includes(d));
    const holdsWith = (people: Person[], wishes: number[]) => {
      const known: Notes = Object.fromEntries(people.map((p) => [p, facts[p]]));
      if (!who) return !possible(room, known, wishesOf(wishes));
      const left = rest.filter((d) => !known[who] || known[who]!.includes(d));
      return left.every((d) => !possible(room, { ...known, [who]: [d] }, wishesOf(wishes)));
    };
    const wishes = needed(list, (w) => holdsWith(peopleIn(facts), w));
    const uses = needed(peopleIn(facts), (p) => holdsWith(p, wishes));
    return {
      who,
      desks,
      wishes,
      seated: uses.filter((p) => sure.includes(p)),
      noted: uses.filter((p) => !sure.includes(p)),
    } as Step;
  };

  if (open >= 0 && !openShown) {
    const all = puzzle.wishes.map((w, i) => i);
    for (let size = 1; size <= MOST_WISHES; size++)
      for (const list of picks(all, size))
        if (!possible(room, facts, wishesOf(list))) return step(list);
    return step(all);
  }

  const numbers = puzzle.wishes.flatMap((w, i) => (i === open ? [] : [i]));
  const free = desksOf(room).filter((d) => !sure.some((p) => seats[p] === d));
  const before = (p: Person) => facts[p]?.filter((d) => free.includes(d)) ?? free;
  /* Wishes say something only about the people in them. */
  const about = (wishes: Wish[]) =>
    wishes.length ? targets.filter((p) => everyone(wishes).includes(p)) : targets;
  const certain = (who: Person, wishes: Wish[]) => {
    const others = before(who).filter((d) => d !== seats[who]);
    return !possible(room, { ...facts, [who]: others }, wishes);
  };
  for (let size = 0; size <= MOST_WISHES; size++)
    for (const list of picks(numbers, size)) {
      const wishes = wishesOf(list);
      const who = about(wishes).find((p) => certain(p, wishes));
      if (who) return step(list, who, [seats[who]!]);
    }

  if (targets.filter((p) => notes[p]).length < MOST_NOTES) {
    let best: { list: number[]; who: Person; desks: number[] } | undefined;
    for (let size = 1; size <= MOST_TO_NARROW && best?.desks.length !== 2; size++)
      for (const list of picks(numbers, size)) {
        const wishes = wishesOf(list);
        for (const who of about(wishes)) {
          const old = before(who);
          const desks = old.filter((d) => possible(room, { ...facts, [who]: [d] }, wishes));
          if (desks.length < old.length && desks.length < (best?.desks.length ?? Infinity))
            best = { list, who, desks };
        }
      }
    if (best) return step(best.list, best.who, best.desks);
  }
  return targets
    .map((p) => step(numbers, p, [seats[p]!]))
    .sort((a, b) => a.wishes.length - b.wishes.length)[0];
}
