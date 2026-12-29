import { holds, involved } from './rules.js';

const desksOf = (room) => room.cells.flatMap((c, i) => (c === 'desk' ? [i] : []));

/* Finds seatings that break at most `allowed` wishes, and stops at `limit` of them. */
export function solutions(people, room, wishes, allowed = 0, limit = 2) {
  const desks = desksOf(room);
  const weight = (p) => wishes.filter((w) => involved(w).includes(p)).length;
  const order = [...people].sort((a, b) => weight(b) - weight(a));
  /* A wish is checked as soon as the last person in it sits. */
  const due = order.map(() => []);
  for (const w of wishes) due[Math.max(...involved(w).map((p) => order.indexOf(p)))].push(w);
  const seats = {};
  const taken = new Set();
  const found = [];
  const place = (n, broken) => {
    if (n === order.length) {
      found.push({ seats: { ...seats }, broken });
      return;
    }
    for (const desk of desks) {
      if (taken.has(desk)) continue;
      seats[order[n]] = desk;
      let b = broken;
      for (const w of due[n]) {
        const at = involved(w).map((p) => seats[p]);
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
function deduce(options, room, wishes) {
  const people = Object.keys(options);
  let changed = true;
  const keep = (p, list) => {
    if (list.length === options[p].length) return true;
    options[p] = list;
    changed = true;
    return list.length > 0;
  };
  while (changed) {
    changed = false;
    for (const w of wishes) {
      const who = involved(w);
      const seen = who.map(() => new Set());
      const at = [];
      const walk = (n) => {
        if (n === who.length) {
          if (holds(w, at, room)) at.forEach((d, i) => seen[i].add(d));
          return;
        }
        for (const d of options[who[n]]) {
          if (at.slice(0, n).includes(d)) continue;
          at[n] = d;
          walk(n + 1);
        }
      };
      walk(0);
      for (let i = 0; i < who.length; i++)
        if (
          !keep(
            who[i],
            options[who[i]].filter((d) => seen[i].has(d)),
          )
        )
          return false;
    }
    for (const p of people) {
      if (options[p].length !== 1) continue;
      for (const q of people)
        if (
          q !== p &&
          !keep(
            q,
            options[q].filter((d) => d !== options[p][0]),
          )
        )
          return false;
    }
    for (const d of desksOf(room)) {
      const can = people.filter((p) => options[p].includes(d));
      if (!can.length) return false;
      if (can.length === 1 && !keep(can[0], [d])) return false;
    }
  }
  return true;
}

/* How hard is it without guessing? 1: step by step, 2: with "what if", 3: harder. If the wishes
   contradict each other, 0 means that this shows step by step, and 2 that it takes a "what if". */
export function difficulty(people, room, wishes) {
  const options = Object.fromEntries(people.map((p) => [p, desksOf(room)]));
  const done = () => people.every((p) => options[p].length === 1);
  if (!deduce(options, room, wishes)) return 0;
  if (done()) return 1;
  for (let again = true; again;) {
    again = false;
    for (const p of people)
      for (const d of options[p]) {
        const trial = { ...options, [p]: [d] };
        if (deduce(trial, room, wishes)) continue;
        options[p] = options[p].filter((x) => x !== d);
        if (!options[p].length || !deduce(options, room, wishes) || done()) return 2;
        again = true;
        break;
      }
  }
  return 3;
}

/* All ways to pick `size` items. */
export function* picks(list, size, from = 0) {
  if (!size) yield [];
  else
    for (let i = from; i <= list.length - size; i++)
      for (const rest of picks(list, size - 1, i + 1)) yield [list[i], ...rest];
}

/* Rates a puzzle with one open wish the way a person solves it: first find a few wishes that
   contradict each other, then try which one of them is the open one.
   conflict: how many wishes that takes at least. The fewer, the easier they are to spot. Undefined
   if it takes more than `most`.
   level: how hard the rest is, as in `difficulty`, for the worst of the wishes in question. */
export function openDifficulty(people, room, wishes, most) {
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
