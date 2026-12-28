/* Explains the next step: which wishes to look at, and what follows from them. This only reads a
   puzzle, so changes here never change past puzzles. */
import { fulfilled, holds, involved } from './rules.js';

/* More wishes than this at once are too many to think about. Ruling out some desks has to be easier
   than finding the only one. */
const MOST_WISHES = 4;
const MOST_TO_NARROW = 3;
/* With this many open notes the next step finds a desk, even if that takes many wishes. */
const MOST_NOTES = 3;

const desksOf = (room) => room.cells.flatMap((c, i) => (c === 'desk' ? [i] : []));
const everyone = (wishes) => [...new Set(wishes.flatMap(involved))];

/* facts: { person: the only desks possible }. With one desk, that person sits there for sure.
   Is there a seating that agrees with the facts and fulfils all of `wishes`? People who are in none
   of them fit in somehow, because there are as many desks as people. */
function possible(room, facts, wishes) {
  const all = desksOf(room);
  const options = (p) => facts[p] ?? all;
  const certain = Object.keys(facts).filter((p) => facts[p].length === 1);
  const people = [...new Set([...certain, ...everyone(wishes)])].sort(
    (a, b) => options(a).length - options(b).length,
  );
  /* A wish is checked as soon as the last person in it sits. */
  const due = people.map(() => []);
  for (const w of wishes) {
    const who = involved(w).map((p) => people.indexOf(p));
    due[Math.max(...who)].push([w, who]);
  }
  const at = [];
  const place = (n) =>
    n === people.length ||
    options(people[n]).some((desk) => {
      if (at.indexOf(desk) >= 0 && at.indexOf(desk) < n) return false;
      at[n] = desk;
      const fine = due[n].every(([w, who]) =>
        holds(
          w,
          who.map((i) => at[i]),
          room,
        ),
      );
      return fine && place(n + 1);
    });
  return place(0);
}

/* All ways to pick `size` items. */
function* picks(list, size, from = 0) {
  if (!size) yield [];
  else
    for (let i = from; i <= list.length - size; i++)
      for (const rest of picks(list, size - 1, i + 1)) yield [list[i], ...rest];
}

/* Leaves out every item that is not needed for `enough` to stay true. */
const needed = (list, enough) =>
  list.reduce((rest, x) => {
    const without = rest.filter((y) => y !== x);
    return enough(without) ? without : rest;
  }, list);

/* The number of the wish that stays open on some days, otherwise -1. */
export const openWish = (puzzle) =>
  puzzle.wishes.findIndex((w) => !fulfilled(w, puzzle.seats, puzzle.room));

/* What to think about next, or undefined if everyone sits.
   sure: people who already sit at the right desk, notes: desks from earlier steps, like facts,
   openShown: the player already knows the open wish.
   The step is { who, desks, wishes, seated, noted }: the wishes with these numbers leave only `desks`
   for `who`. For that you also need to know that `seated` sit right, and the notes about `noted`.
   Without `who`, the wishes contradict each other, so the open one is among them. */
export function nextStep(puzzle, sure, notes = {}, openShown = false) {
  const { room, seats } = puzzle;
  const facts = { ...notes, ...Object.fromEntries(sure.map((p) => [p, [seats[p]]])) };
  const targets = puzzle.staff.filter((p) => !sure.includes(p));
  if (!targets.length) return undefined;
  const open = openWish(puzzle);
  const wishesOf = (list) => list.map((i) => puzzle.wishes[i]);
  const step = (list, who, desks) => {
    /* Nobody else can sit at a desk that is ruled out for `who`. */
    const rest = desksOf(room).filter((d) => !desks?.includes(d));
    const holdsWith = (people, wishes) => {
      const known = Object.fromEntries(people.map((p) => [p, facts[p]]));
      if (!who) return !possible(room, known, wishesOf(wishes));
      const left = rest.filter((d) => !known[who] || known[who].includes(d));
      return left.every((d) => !possible(room, { ...known, [who]: [d] }, wishesOf(wishes)));
    };
    const wishes = needed(list, (w) => holdsWith(Object.keys(facts), w));
    const uses = needed(Object.keys(facts), (p) => holdsWith(p, wishes));
    return {
      who,
      desks,
      wishes,
      seated: uses.filter((p) => sure.includes(p)),
      noted: uses.filter((p) => !sure.includes(p)),
    };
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
  const before = (p) => facts[p]?.filter((d) => free.includes(d)) ?? free;
  /* Wishes say something only about the people in them. */
  const about = (wishes) =>
    wishes.length ? targets.filter((p) => everyone(wishes).includes(p)) : targets;
  const certain = (who, wishes) => {
    const others = before(who).filter((d) => d !== seats[who]);
    return !possible(room, { ...facts, [who]: others }, wishes);
  };
  for (let size = 0; size <= MOST_WISHES; size++)
    for (const list of picks(numbers, size)) {
      const wishes = wishesOf(list);
      const who = about(wishes).find((p) => certain(p, wishes));
      if (who) return step(list, who, [seats[who]]);
    }

  if (targets.filter((p) => notes[p]).length < MOST_NOTES) {
    let best;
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
    .map((p) => step(numbers, p, [seats[p]]))
    .sort((a, b) => a.wishes.length - b.wishes.length)[0];
}
