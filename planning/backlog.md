# Backlog

Ideas that are not decided yet. Nothing here is promised.

## Art styles

The game has three: stationery, classic and paper collage. Further ideas, the most promising first:

| Style          | Idea                                                                                                                                        | Good to know                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Spreadsheet    | The office lies in a sheet with column letters, row numbers and a formula bar. People are made of coloured cells, wishes are cell comments. | Looks like work from a distance. Rows are easier to see than in any other style.            |
| Fax machine    | Black and white on thermal paper with a coarse screen, stripes and a fax header. Wishes are forms and get a stamp once they are ticked off. | Without colours, people have to be told apart by hair and belongings.                       |
| Cross-stitch   | Everything is embroidered on fabric, like a picture in Gisela's living room.                                                                | Small belongings get coarse.                                                                |
| Pixel art      | An office on a computer of the nineties, every wish in a window of its own.                                                                 | There is a mockup. Faces have to be set by hand, belongings blur, the font is hard to read. |
| Seventies      | Orange, brown and mustard, a coarse printing screen and wood veneer.                                                                        | Mostly colours and patterns, so the least work.                                             |
| Clay           | Round, shiny figures with fingerprints, like in a stop-motion film.                                                                         | Cute, but a lot of work. It may not be possible to make it from the drawings.               |
| Technical plan | Thin white lines on blue, with dimension arrows and numbers on the furniture.                                                               | Quick to make, but close to stationery in dark mode.                                        |
| Stained glass  | Glowing panes with thick lead frames, and Kevin with a halo.                                                                                | Splendid, but the worst for small details.                                                  |
| Isometric      | The office from diagonally above, like a doll's house.                                                                                      | The most work: everything has to be drawn anew, and rows are harder to see.                 |

A new style draws the shapes of the existing drawings again (`src/redraw.js`) and is added in
`src/styles.js`. That should work for all of them except isometric, and perhaps clay. It has to work
on a phone, in light and dark mode, and keep all movement.

## Puzzles

- **Rate the puzzles with one open wish:** On Wednesdays and Sundays, and in free play with an open wish, the difficulty is not checked, so a puzzle can be much easier or harder than its neighbours. The solver in `src/solver.js` that works like a person would have to handle that one wish is wrong. Puzzles of past days must stay the same, so this needs a new edition in `src/rules.js`.

## Language

- **Use all preferred languages of the browser:** On the first visit `src/main.js` only looks at the first one (`navigator.language`). Someone with French before German gets English. With `navigator.languages`, the first one that has a translation would win.
