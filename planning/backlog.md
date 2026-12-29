# Backlog

Ideas that are not decided yet. Nothing here is promised.

## Art styles

The game already has stationery, classic, paper collage, spreadsheet, fax machine, cross-stitch, seventies and clay. Further ideas, the most promising first:

| Style          | Idea                                                                          | Good to know                                                                                |
| -------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Pixel art      | An office on a computer of the nineties, every wish in a window of its own.   | There is a mockup. Faces have to be set by hand, belongings blur, the font is hard to read. |
| Technical plan | Thin white lines on blue, with dimension arrows and numbers on the furniture. | Quick to make, but close to stationery in dark mode.                                        |
| Stained glass  | Glowing panes with thick lead frames, and Kevin with a halo.                  | Splendid, but the worst for small details.                                                  |
| Isometric      | The office from diagonally above, like a doll's house.                        | The most work: everything has to be drawn anew, and rows are harder to see.                 |

A new style draws the shapes of the existing drawings again (`src/redraw.ts`) and is added in
`src/styles.ts`. That should work for all of them except isometric. It has to work
on a phone, in light and dark mode, and keep all movement.

## Playing

- **Achievements:** Small awards such as “A week without a hint” or “Kevin sat alone”. Everything they need has to come from the saved games, so that past days count as well. Free play stays out of it, like in the calendar.
- **Taking the progress along:** Moving it to another device with a code, without a server. On the iPhone the installed app has its own save, so today the progress from Safari is lost there. Open: how long the code gets after a year of puzzles, and what happens if both devices already have progress.
