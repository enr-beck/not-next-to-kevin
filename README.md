# Not Next to Kevin

[![CI](https://github.com/enr-beck/not-next-to-kevin/actions/workflows/ci.yml/badge.svg)](https://github.com/enr-beck/not-next-to-kevin/actions/workflows/ci.yml)

A daily logic puzzle about an office. Everyone gets a desk, everyone has wishes, and there is exactly one seating plan that works. It is available in English and German (_Nicht neben Kevin_) and starts in the preferred language of your browser, or in English if there is no translation.

This is an early prototype.

## Playing

**<https://enr-beck.github.io/not-next-to-kevin/>**

- Tap someone and then a desk, or drag them there. Tapping two seated people swaps them.
- Everyone gets the same puzzle each day. The arrows lead to past days, back to 1 December 2026.
- The copied result links to the puzzle of its day, so friends get the same one.
- Tapping the date opens a calendar with solved and open days, your best time and your longest streak.
- It usually gets harder from Monday (6 people) to Saturday (9 people).
- On Wednesdays and Sundays exactly one wish cannot be fulfilled, and you have to find out which.
- Ticking off a wish about a row briefly shows that row in the plan, going by who already has a desk.
- After a solved puzzle, free play offers as many more as you like, in four difficulties. They do not count for the calendar or the streak.
- Outside the windows it is as late as on your clock. The season follows the date, the weather is made up. Neither has anything to do with the wishes.
- The palette at the top changes the art style: classic, stationery or paper collage. It also switches between light and dark, which otherwise follows the device. Both choices are saved in the browser.
- A hint first marks the wishes to look at. A second tap shows what follows from them.

The game can be installed as an app and then also runs offline:

- **Android and computer (Chrome, Edge):** "Install app" or "Add to Home screen" in the browser menu
- **iPhone and iPad:** in Safari "Share", then "Add to Home Screen". The app has its own save there, the one from Safari is not carried over.

## How it works

There is no server. The puzzle is computed from the date, or in free play from difficulty and number, and progress stays in the browser.

A puzzle starts with a random room and seating. Wishes that are true for it are added until only one seating is left, then all unnecessary ones are dropped. A second solver works like a person, one wish at a time, and rejects puzzles that are too easy or too hard for the weekday. It does not rate Wednesdays and Sundays yet.

New kinds of wishes and rooms come in editions, each beginning on a certain day. Past days keep the edition they were published with, so saved games and shared links stay valid. The second edition begins on 1 January 2027, in free play right away. It adds the meeting room, rooms with four rows and three kinds of wishes.

## Development

You need Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

| Command                | What it does                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `npm run build`        | Builds the game into `dist`                                                         |
| `npm test`             | Checks all puzzles of a year (exactly one solution, right difficulty) and all texts |
| `npm run test:browser` | Builds the game and plays it in a browser, on desktop and phone size                |
| `npm run icons`        | Draws the app icons again, for example after changing Kevin                         |
| `npm run format`       | Formats the code                                                                    |

| File                                  | Content                                                    |
| ------------------------------------- | ---------------------------------------------------------- |
| `src/rules.js`                        | People, weekdays and all kinds of wishes, without any text |
| `src/puzzle.js`                       | Computes the daily and free puzzles                        |
| `src/solver.js`                       | Counts solutions and rates the difficulty                  |
| `src/hints.js`                        | Finds the next step and the wishes that explain it         |
| `src/lang/`                           | All texts, one file per language, plus one for the jokes   |
| `src/art.js`, `src/belongings.js`     | People, objects, and what everyone has on their desk       |
| `src/windows.js`                      | View out of the windows: time of day, season and weather   |
| `src/styles.js`                       | The art styles to choose from, loaded when needed          |
| `src/redraw.js`                       | Draws the finished drawings again in another style         |
| `src/pen.js`, `src/pen.css`           | Stationery: ballpoint pen and highlighters                 |
| `src/collage.js`, `src/collage.css`   | Paper collage                                              |
| `src/room.css`                        | Colours of each weekday, windows, carpet and shadows       |
| `src/motion.js`, `src/motion.css`     | All movement, and the party after a solved puzzle          |
| `src/calendar.js`                     | Calendar and statistics                                    |
| `src/pwa.js`, `src/service-worker.js` | Installable app, offline use and updates                   |
| `src/index.html`, `src/main.js`       | The page and its interface                                 |

Every push is checked. On `main`, the checked build is then published.

New people, objects and belongings are only drawn once, in the classic style. The other styles are made from these drawings, so look at them in all three.

**Careful:** changes to `src/rules.js`, `src/puzzle.js`, `src/solver.js` or `src/random.js` can change past puzzles. `npm test` notices that. Add anything new as another edition in `src/rules.js` that begins on a day in the future.

## License

[MIT](LICENSE): you may use, change and share everything here, including the characters and texts, as long as you keep the copyright notice.

The fonts are not part of that. Barlow, Barlow Semi Condensed, Caveat Brush, Londrina Solid and Patrick Hand are under the SIL Open Font License 1.1. The build puts their copyright and license texts into `licenses.txt`, next to the game.
