import { PEOPLE } from '../rules.js';
import de from './de.js';
import en from './en.js';

export const languages = { de, en };

/* The first of the browser's languages, such as `fr-CH` or `de`, that has a translation */
export const preferredLanguage = (tags) =>
  tags.map((tag) => tag.split('-')[0]).find((code) => languages[code]) ?? 'en';

/* The joke after a wish. Which one is only decided here and by the stored line of the wish, so new
   jokes never change a puzzle. */
export function jokeOf({ jokes }, w) {
  if (w.other === 'kevin' || w.third === 'kevin') return jokes.aboutKevin[w.type][w.line];
  return jokes.own[w.who][w.type][w.line] ?? jokes.any[w.type][PEOPLE.indexOf(w.who) % 3];
}
