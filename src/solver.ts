import { holds, involved, type Person, type Room, type Seats, type Wish } from './rules.ts';

/* The desks that are still possible, with an entry for everyone in the puzzle */
type Options = Partial<Record<Person, number[]>>;

const desksOf = (room: Room) => room.cells.flatMap((c, i) => (c === 'desk' ? [i] : []));

/* Finds seatings that break at most `allowed` wishes, and stops at `limit` of them. */
export function solutions(
  people: readonly Person[],
  room: Room,
  wishes: Wish[],
  allowed = 0,
  limit = 2,
) {
  const desks = desksOf(room);
  const weight = (p: Person) => wishes.filter((w) => involved(w).includes(p)).length;
  const order = [...people].sort((a, b) => weight(b) - weight(a));
  /* A wish is checked as soon as the last person in it sits. */
  const due: Wish[][] = order.map(() => []);
  for (const w of wishes) due[Math.max(...involved(w).map((p) => order.indexOf(p)))]!.push(w);
  const seats: Seats = {};
  const taken = new Set<number>();
  const found: { seats: Seats; broken: number }[] = [];
  const place = (n: number, broken: number) => {
    if (n === order.length) {
      found.push({ seats: { ...seats }, broken });
      return;
    }
    for (const desk of desks) {
      if (taken.has(desk)) continue;
      seats[order[n]!] = desk;
      let b = broken;
      for (const w of due[n]!) {
        const at = involved(w).map((p) => seats[p]!);
        if (!holds(w, at, room) && ++b > allowed) break;
      }
      if (b > allowed) continue;
      taken.add(desk);
      place(n + 1, b);
      taken.delete(desk);
      if (found.length >= limit) return;
    }
  };
  place(0, 0);
  return found;
}

/* Rules out desks the way a person does, one wish at a time. Returns false on a contradiction. */
function deduce(options: Options, room: Room, wishes: Wish[]) {
  const people = Object.keys(options) as Person[];
  let changed = true;
  const keep = (p: Person, list: number[]) => {
    if (list.length === options[p]!.length) return true;
    options[p] = list;
    changed = true;
    return list.length > 0;
  };
  while (changed) {
    changed = false;
    for (const w of wishes) {
      const who = involved(w);
      const seen = who.map(() => new Set<number>());
      const at: number[] = [];
      const walk = (n: number) => {
        if (n === who.length) {
          if (holds(w, at, room)) at.forEach((d, i) => seen[i]!.add(d));
          return;
        }
        for (const d of options[who[n]!]!) {
          if (at.slice(0, n).includes(d)) continue;
          at[n] = d;
          walk(n + 1);
        }
      };
      walk(0);
      for (let i = 0; i < who.length; i++)
        if (
          !keep(
            who[i]!,
            options[who[i]!]!.filter((d) => seen[i]!.has(d)),
          )
        )
          return false;
    }
    for (const p of people) {
      if (options[p]!.length !== 1) continue;
      for (const q of people)
        if (
          q !== p &&
          !keep(
            q,
            options[q]!.filter((d) => d !== options[p]![0]),
          )
        )
          return false;
    }
    for (const d of desksOf(room)) {
      const can = people.filter((p) => options[p]!.includes(d));
      if (!can.length) return false;
      if (can.length === 1 && !keep(can[0]!, [d])) return false;
    }
  }
  return true;
}

/* How hard is it without guessing? 1: step by step, 2: with "what if", 3: harder. If the wishes
   contradict each other, 0 means that this shows step by step, and 2 that it takes a "what if". */
export function difficulty(people: readonly Person[], room: Room, wishes: Wish[]) {
  const options: Options = Object.fromEntries(people.map((p) => [p, desksOf(room)]));
  const done = () => people.every((p) => options[p]!.length === 1);
  if (!deduce(options, room, wishes)) return 0;
  if (done()) return 1;
  for (let again = true; again;) {
    again = false;
    for (const p of people)
      for (const d of options[p]!) {
        const trial = { ...options, [p]: [d] };
        if (deduce(trial, room, wishes)) continue;
        options[p] = options[p]!.filter((x) => x !== d);
        if (!options[p]!.length || !deduce(options, room, wishes) || done()) return 2;
        again = true;
        break;
      }
  }
  return 3;
}

/* All ways to pick `size` items. */
export function* picks<T>(list: readonly T[], size: number, from = 0): Generator<T[]> {
  if (!size) yield [];
  else
    for (let i = from; i <= list.length - size; i++)
      for (const rest of picks(list, size - 1, i + 1)) yield [list[i]!, ...rest];
}

/* Rates a puzzle with one open wish the way a person solves it: first find a few wishes that
   contradict each other, then try which one of them is the open one.
   conflict: how many wishes that takes at least. The fewer, the easier they are to spot. Undefined
   if it takes more than `most`.
   level: how hard the rest is, as in `difficulty`, for the worst of the wishes in question. */
export function openDifficulty(
  people: readonly Person[],
  room: Room,
  wishes: Wish[],
  most: number,
): { conflict?: number; level?: number } {
  for (let conflict = 1; conflict <= most; conflict++) {
    const found = [...picks(wishes, conflict)].filter(
      (list) => !solutions(people, room, list, 0, 1).length,
    );
    if (!found.length) continue;
    /* The open wish is part of every contradiction. */
    const suspects = wishes.filter((w) => found.every((list) => list.includes(w)));
    const levels = suspects.map((w) =>
      difficulty(
        people,
        room,
        wishes.filter((x) => x !== w),
      ),
    );
    return { conflict, level: Math.max(...levels) };
  }
  return {};
}
