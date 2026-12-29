/* What people say at certain moments. Like the jokes after the wishes, a remark is never a clue: it
   only depends on the day and on what everyone can see. */
import { weekday, type BasicPuzzle } from './puzzle.ts';
import { adjacent, involved, type Person, type Seats, type Wish } from './rules.ts';

/* Whether someone asked for the desk next to Kevin */
export const likesKevin = (w: Wish, who: Person) =>
  w.who === who && ['next', 'between'].includes(w.type) && involved(w).includes('kevin');

/* On which of the special weekdays a day falls, if any */
export const momentOf = (day: string) =>
  (({ 0: 'monday', 4: 'friday' }) as const)[weekday(day) as 0 | 4] ?? null;

/* Who comments on a move that brought somebody next to Kevin: Kevin if he moved himself, otherwise
   the new neighbour, unless that is just what they asked for. */
export function newNeighbour(
  { staff, wishes, room }: Pick<BasicPuzzle, 'staff' | 'wishes' | 'room'>,
  before: Seats,
  after: Seats,
): Person | null {
  const beside = (p: Person, { [p]: cell, kevin }: Seats) =>
    p !== 'kevin' && cell !== undefined && kevin !== undefined && adjacent(cell, kevin, room.cols);
  const found = staff.filter((p) => beside(p, after) && !beside(p, before));
  if (found.length && before.kevin !== after.kevin) return 'kevin';
  return found.find((p) => !wishes.some((w) => likesKevin(w, p))) ?? null;
}

/* Who has the word after a solved puzzle, and with which of their lines. Nobody who sulks. */
export function speakerOf(
  { staff, number }: { staff: Person[]; number: number },
  sulking: Person | undefined,
) {
  const happy = staff.filter((p) => p !== sulking);
  return { who: happy[number % happy.length]!, line: Math.floor(number / happy.length) % 2 };
}
