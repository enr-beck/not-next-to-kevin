/* The introduction for new players: a small puzzle with three people that explains the rules while
   it is solved. It is never saved, so it does not touch the calendar, the statistics or any puzzle. */
import type { BasicPuzzle } from './puzzle.ts';
import type { Person, Seats } from './rules.ts';

export interface Tutorial extends BasicPuzzle {
  tutorial: true;
  day?: undefined;
  free?: undefined;
  number?: undefined;
  stars?: undefined;
}
export const TUTORIAL: Tutorial = {
  id: 'tutorial',
  tutorial: true,
  room: { cols: 3, cells: ['desk', 'desk', 'coffee', 'desk', 'palm', 'gap'] },
  staff: ['kevin', 'gisela', 'yusuf'],
  seats: { kevin: 3, gisela: 0, yusuf: 1 },
  wishes: [
    { type: 'next', who: 'kevin', other: 'gisela', line: 0 },
    { type: 'window', who: 'gisela', line: 1 },
    { type: 'row', who: 'yusuf', other: 'gisela', line: 0 },
    { type: 'notNext', who: 'yusuf', other: 'kevin', line: 0 },
  ],
};

/* One rule per step. who: finds a desk in this step, wishes: the ones to look at, row: shown in the
   plan. In the last step everyone sits, and only the check is left. */
interface Lesson {
  id: 'row' | 'next' | 'all' | 'check';
  who?: Person;
  wishes: number[];
  row?: number;
}
export const STEPS: Lesson[] = [
  { id: 'row', who: 'kevin', wishes: [1, 2], row: 0 },
  { id: 'next', who: 'gisela', wishes: [0] },
  { id: 'all', who: 'yusuf', wishes: [2, 3] },
  { id: 'check', wishes: [] },
];

/* The first step whose person is not at the right desk yet.
   wrong: that person sits, but somewhere else. */
export function lessonOf(seats: Seats) {
  const index = STEPS.findIndex(({ who }) => !who || seats[who] !== TUTORIAL.seats[who]);
  /* There always is one, because the last step has no person. */
  const step = STEPS[index]!;
  return { ...step, number: index + 1, wrong: !!step.who && seats[step.who] !== undefined };
}
