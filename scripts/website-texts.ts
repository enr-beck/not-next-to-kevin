/* What softcapgames.com says about the game. Numbers come from the code, so they are always right. */
import { ACHIEVEMENTS } from '../src/achievements.ts';
import { LEVELS } from '../src/puzzle.ts';
import { PEOPLE } from '../src/rules.ts';
import en from '../src/lang/en.ts';
import type { Language } from '../src/lang/index.ts';

const people = PEOPLE.length;
const styles = Object.keys(en.styles).length;
const levels = Object.keys(LEVELS).length;
const achievements = ACHIEVEMENTS.length;

interface WebsiteTexts {
  /* On the start page of the website, too */
  text: string;
  facts: string[];
  /* Describes the first picture */
  alt: string;
  features: { title: string; text: string }[];
  /* Captions of the pictures in the size of a phone */
  screens: { hint: string; solved: string; calendar: string };
  gallery: { title: string; text: string };
}

export const texts: Record<Language, WebsiteTexts> = {
  de: {
    text: 'Alle bekommen einen Schreibtisch, alle haben Wünsche, und genau ein Sitzplan geht auf. Jeden Tag gibt es ein neues Rätsel, danach freies Spiel, so lange du willst. Eine Einführung hilft beim Einstieg.',
    facts: ['Logikrätsel', 'Allein', 'Beta, täglich spielbar'],
    alt: 'Gezeichneter Büroplan: Gisela, Kevin und Ingrid sitzen schon, die übrigen Schreibtische sind noch frei.',
    features: [
      {
        title: 'Jeden Tag ein neuer Sitzplan',
        text: 'Alle bekommen dasselbe Rätsel. Zum Wochenende hin wird es schwerer, und mittwochs und sonntags lässt sich genau ein Wunsch nicht erfüllen. Welcher, musst du herausfinden.',
      },
      {
        title: 'Tipps, die erklären',
        text: 'Ein Tipp zeigt dir erst, welche Wünsche du dir ansehen solltest. Erst beim zweiten Mal verrät er, was daraus folgt.',
      },
      {
        title: 'Weiterspielen, so lange du willst',
        text: `Im freien Spiel warten beliebig viele weitere Rätsel in ${levels} Schwierigkeiten.`,
      },
      {
        title: 'Ein Büro voller Eigenheiten',
        text: `${people} Kolleginnen und Kollegen haben eigene Sachen auf dem Tisch und eigene Gründe für ihre Wünsche. Vor den Fenstern ist es so spät wie bei dir.`,
      },
      {
        title: 'Erfolge und Kalender',
        text: `Der Kalender zählt deine Serie und führt zu ${achievements} kleinen Auszeichnungen. Vergangene Tage kannst du nachholen.`,
      },
      {
        title: 'Auch ohne Netz',
        text: 'Das Spiel lässt sich als App installieren. Mit einem Code nimmst du deinen Spielstand auf ein anderes Gerät mit.',
      },
    ],
    screens: {
      hint: 'Ein Tipp, wenn du nicht weiterkommst',
      solved: 'Ein Ergebnis zum Teilen',
      calendar: 'Ein Kalender mit deiner Serie',
    },
    gallery: {
      title: `Ein Büro, ${styles} Stile`,
      text: 'Die Palette oben im Spiel wechselt den Stil, hell oder dunkel. Die Farben im Büro ändern sich außerdem mit dem Wochentag.',
    },
  },
  en: {
    text: 'Everyone gets a desk, everyone has wishes, and exactly one seating plan works. There is a new puzzle every day, then free play for as long as you like. An introduction helps you get started.',
    facts: ['Logic puzzle', 'Single-player', 'Beta, playable daily'],
    alt: 'Hand-drawn office plan: Gisela, Kevin and Ingrid are seated, the other desks are still free.',
    features: [
      {
        title: 'A new seating plan every day',
        text: 'Everyone gets the same puzzle. It gets harder towards the weekend, and on Wednesdays and Sundays exactly one wish cannot be fulfilled. You have to find out which.',
      },
      {
        title: 'Hints that explain',
        text: 'A hint first shows which wishes to look at. Only the second one tells you what follows from them.',
      },
      {
        title: 'Keep playing as long as you like',
        text: `Free play has as many more puzzles as you want, in ${levels} difficulties.`,
      },
      {
        title: 'An office full of quirks',
        text: `${people} colleagues have their own things on their desks and their own reasons for their wishes. Outside the windows it is as late as where you are.`,
      },
      {
        title: 'Achievements and a calendar',
        text: `The calendar counts your streak and leads to ${achievements} small awards. You can catch up on past days.`,
      },
      {
        title: 'Offline, too',
        text: 'You can install the game as an app. A code takes your progress to another device.',
      },
    ],
    screens: {
      hint: 'A hint when you are stuck',
      solved: 'A result to share',
      calendar: 'A calendar with your streak',
    },
    gallery: {
      title: `One office, ${styles} styles`,
      text: 'The palette at the top of the game changes the style, light or dark. The colours of the office also change with the weekday.',
    },
  },
};
