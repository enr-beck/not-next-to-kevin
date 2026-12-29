import { PEOPLE, type Wish } from '../rules.ts';
import de, { type Texts } from './de.ts';
import en from './en.ts';

export type { Texts };
export type Language = 'de' | 'en';
export const languages: Record<Language, Texts> = { de, en };
export const isLanguage = (code: unknown): code is Language => !!languages[code as Language];

/* The first of the browser's languages, such as `fr-CH` or `de`, that has a translation */
export const preferredLanguage = (tags: readonly string[]) =>
  tags.map((tag) => tag.split('-')[0]).find(isLanguage) ?? 'en';

/* The joke after a wish. Which one is only decided here and by the stored line of the wish, so new
   jokes never change a puzzle. */
export function jokeOf({ jokes }: Texts, w: Wish & { line: number }) {
  /* There are such jokes for all wishes about somebody else. */
  if (w.other === 'kevin' || w.third === 'kevin')
    return jokes.aboutKevin[w.type as keyof typeof jokes.aboutKevin][w.line];
  return jokes.own[w.who][w.type][w.line] ?? jokes.any[w.type][PEOPLE.indexOf(w.who) % 3];
}
