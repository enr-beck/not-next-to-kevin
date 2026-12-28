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

/* Rules out desks the way a person does, one wish at a time. Returns false on a contradiction.
   `order` collects people in the order in which their desk becomes certain. */
function deduce(options, room, wishes, order = []) {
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
      if (!order.includes(p)) order.push(p);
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

/* How hard is it without guessing? 1: step by step, 2: with "what if", 3: harder. */
export function difficulty(people, room, wishes) {
  const options = Object.fromEntries(people.map((p) => [p, desksOf(room)]));
  const order = [];
  const done = () => people.every((p) => options[p].length === 1);
  if (!deduce(options, room, wishes, order)) return { level: 0, order };
  if (done()) return { level: 1, order };
  for (let again = true; again;) {
    again = false;
    for (const p of people)
      for (const d of options[p]) {
        const trial = { ...options, [p]: [d] };
        if (deduce(trial, room, wishes)) continue;
        options[p] = options[p].filter((x) => x !== d);
        deduce(options, room, wishes, order);
        if (done()) return { level: 2, order };
        again = true;
        break;
      }
  }
  return { level: 3, order };
}
