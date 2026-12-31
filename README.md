# Not Next to Kevin

[![CI](https://github.com/enr-beck/not-next-to-kevin/actions/workflows/ci.yml/badge.svg)](https://github.com/enr-beck/not-next-to-kevin/actions/workflows/ci.yml)

A daily logic puzzle about an office. Everyone gets a desk, everyone has wishes, and there is exactly one seating plan that works.

**[Play it in the browser](https://not-next-to-kevin.softcapgames.com/)**, free and without an account, in English or German (_Nicht neben Kevin_).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/game-dark.png">
  <img src="docs/game.png" alt="The office plan with three people at their desks, five more waiting for one, and the list of wishes next to it">
</picture>

This is an early prototype.

## Playing

Tap someone and then a desk, or drag them there. Tapping two seated people swaps them. When everyone has a desk, check the plan.

| A hint when you are stuck                                                          | A result to share                                                                     | A calendar with your streak                                                                    |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| ![A hint asks where Svetlana can sit and names the wish that helps](docs/hint.png) | ![Everyone cheers above the time, the attempts and a result to copy](docs/solved.png) | ![December with solved and open days, the best time and the longest streak](docs/calendar.png) |

- **A new puzzle every day:** Everyone gets the same one. The arrows and the calendar lead to past days, back to 1 December 2026.
- **Harder through the week:** It usually goes from 6 people on Monday to 9 on Saturday. On Wednesdays and Sundays exactly one wish cannot be fulfilled, and you have to find out which.
- **Hints that explain:** A hint first marks the wishes to look at. A second tap shows what follows from them.
- **Notes:** Switch them on to mark every desk that is still possible for somebody. Hints do not look at them.
- **An introduction:** On the first visit, a small practice puzzle with three people explains “next to”, “row” and several wishes while you solve it. You can skip it, and find it again under “Rules”.
- **Help with rows:** Ticking off a wish about a row briefly shows that row in the plan, going by who already has a desk.
- **Sharing:** The copied result links to the puzzle of its day, so friends get the same one.
- **Free play:** After a solved puzzle there are as many more as you like, in four difficulties. They do not count for the calendar or the streak.
- **Achievements:** The calendar leads to twelve small awards for daily puzzles. Past days count as well.
- **What's new:** The megaphone at the top lists all changes since the first version and counts those you have not read yet.
- **A living office:** Everyone has their own things on their desk and their own reasons for their wishes. They also have something to say on Mondays and Fridays, when they land next to Kevin and when the puzzle is solved. Outside the windows it is as late as on your clock, and the season follows the date. None of this has anything to do with the solution.

### Art styles

The game starts in stationery, and the palette at the top changes the style. It also switches between light and dark, which otherwise follows the device. Both choices are saved in the browser.

| Stationery                                                                         | Classic                                                         | Paper collage                                                | Spreadsheet                                                            | Fax machine                                                        | Cross-stitch                                                    | Seventies                                                                 | Clay                                                     |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------- |
| ![The solved office drawn with ballpoint pen and highlighters](docs/style-pen.png) | ![The same office in the classic style](docs/style-classic.png) | ![The same office made of cut paper](docs/style-collage.png) | ![The same office in the cells of a table](docs/style-spreadsheet.png) | ![The same office in black and white on a fax](docs/style-fax.png) | ![The same office embroidered on fabric](docs/style-stitch.png) | ![The same office in orange, brown and mustard](docs/style-seventies.png) | ![The same office modelled in clay](docs/style-clay.png) |

### Installing

The game can be installed as an app and then also runs offline:

- **Android and computer (Chrome, Edge):** "Install app" or "Add to Home screen" in the browser menu
- **iPhone and iPad:** in Safari "Share", then "Add to Home Screen". The app has its own save there. Bring the one from Safari along with a code, see below.

### Taking your progress along

“Take your progress along” in the calendar shows a code with everything you have played. Paste it in the same window on another device, or choose “Bring your progress” on the first visit there. After a year of puzzles the code has about 5,000 characters.

If both devices have progress, nothing gets lost: for each puzzle the better result counts. Solved on its own day comes first, then fewer hints, then less time. Language, style and brightness only come along where you have not chosen them yet.

## How it works

The game needs no server of its own, it only consists of files. The language is the first one in your browser's list that has a translation, or else English. The puzzle is computed from the date, or in free play from difficulty and number, and progress stays in the browser.

A puzzle starts with a random room and seating. Wishes that are true for it are added until only one seating is left, then all unnecessary ones are dropped. A second solver works like a person, one wish at a time, and rejects puzzles that are too easy or too hard for the weekday. On Wednesdays and Sundays it also looks at how many wishes you have to compare to find the open one: two or three on Wednesdays, three or four on Sundays.

New people, kinds of wishes and rooms come in editions, each beginning on a certain day. Past days keep the edition they were published with, so saved games and shared links stay valid. The second edition begins on 1 January 2027, in free play right away. It adds the meeting room, rooms with four rows and three kinds of wishes. The third begins on 4 January 2027 and is the first to rate Wednesdays and Sundays. The fourth begins on 11 January 2027 and adds eight people.

## Development

The game is written in TypeScript. You need Node.js 22.18 or newer, which runs the tests and scripts without a build.

```bash
npm install
npm run dev
```

| Command                | What it does                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `npm run build`        | Builds the game into `dist`                                                         |
| `npm test`             | Checks all puzzles of a year (exactly one solution, right difficulty) and all texts |
| `npm run test:browser` | Builds the game and plays it in a browser, on desktop and phone size                |
| `npm run test:deploy`  | Checks publishing on the server, also with Caddy if `CADDY` is the path to it       |
| `npm run typecheck`    | Checks all types, and that every language has the same texts                        |
| `npm run icons`        | Draws the app icons again, for example after changing Kevin or the stationery style |
| `npm run screenshots`  | Takes the pictures in this file again, after `npm run build`                        |
| `npm run website`      | Puts texts and pictures for softcapgames.com into `dist`, after `npm run build`     |
| `npm run format`       | Formats the code                                                                    |

| File                                        | Content                                                    |
| ------------------------------------------- | ---------------------------------------------------------- |
| `src/rules.ts`                              | People, weekdays and all kinds of wishes, without any text |
| `src/puzzle.ts`                             | Computes the daily and free puzzles                        |
| `src/solver.ts`                             | Counts solutions and rates the difficulty                  |
| `src/hints.ts`                              | Finds the next step and the wishes that explain it         |
| `src/tutorial.ts`                           | The introduction: its practice puzzle and its steps        |
| `src/lang/`                                 | All texts, one file per language, plus one for the jokes   |
| `src/art.ts`, `src/belongings.ts`           | People, objects, and what everyone has on their desk       |
| `src/windows.ts`                            | View out of the windows: time of day, season and weather   |
| `src/styles.ts`                             | The art styles to choose from, and the default one         |
| `src/redraw.ts`                             | Draws the finished drawings again in another style         |
| `src/pen.ts`, `src/pen.css`                 | Stationery, the default: pen and highlighters              |
| `src/collage.ts`, `src/collage.css`         | Paper collage                                              |
| `src/spreadsheet.ts`, `src/spreadsheet.css` | Spreadsheet                                                |
| `src/fax.ts`, `src/fax.css`                 | Fax machine: hatchings instead of colours                  |
| `src/stitch.ts`, `src/stitch.css`           | Cross-stitch                                               |
| `src/seventies.ts`, `src/seventies.css`     | Seventies: few inks and a coarse screen                    |
| `src/clay.ts`, `src/clay.css`               | Clay: round shapes with light and shade                    |
| `src/room.css`                              | Colours of each weekday, windows, carpet and shadows       |
| `src/motion.ts`, `src/motion.css`           | All movement, and the party after a solved puzzle          |
| `src/calendar.ts`                           | Calendar and statistics                                    |
| `src/achievements.ts`                       | Achievements and their overview                            |
| `src/transfer.ts`                           | The code that takes the progress to another device         |
| `src/changelog.ts`                          | "What's new?", made from the two changelogs                |
| `src/pwa.ts`, `src/service-worker.ts`       | Installable app, offline use and updates                   |
| `src/address.ts`, `src/move`                | New address, and the page at the old one                   |
| `scripts/website-texts.ts`                  | What softcapgames.com says about the game                  |
| `scripts/check-website-texts.ts`            | Reminds pull requests with something new of these texts    |
| `deploy`                                    | Setup of the server, and publishing there                  |
| `src/index.html`, `src/main.ts`             | The page and its interface                                 |
| `public/softcap-splash.js`                  | The intro of Soft Cap Games, an unchanged copy             |
| `src/logo`                                  | The logo of Soft Cap Games in three variants, also copies  |

All changes that players notice are in [CHANGELOG.md](CHANGELOG.md), and in German in [CHANGELOG.de.md](CHANGELOG.de.md). The build packs both into the game.

Every push is checked, unless it only changes Markdown files other than these two. On `main`, the checked build is then published, see [Publishing](#publishing). The page of the run on GitHub shows the results of the browser tests, with the errors of failed ones, and what was published.

A pull request that adds something new also changes the texts for softcapgames.com, or says in its description why they stay as they are. Another check reminds you of that, see [CLAUDE.md](CLAUDE.md).

The types of the texts come from `src/lang/de.ts`, so a text that is missing in another language or left over there fails the type check. The service worker has a `tsconfig.worker.json` of its own, because it does not run in the page.

New people, objects and belongings are only drawn once, in the classic style. The other styles are made from these drawings, so look at them in all styles. If the game looks different afterwards, take the pictures in `docs` again.

The intro comes from [soft-cap-brand](https://github.com/enr-beck/soft-cap-brand). Change it there first and then copy it here. It stays away when a script controls the browser, so tests and pictures get to the game directly.

**Careful:** changes to `src/rules.ts`, `src/puzzle.ts`, `src/solver.ts` or `src/random.ts` can change past puzzles. `npm test` notices that. Add anything new as another edition in `src/rules.ts` that begins on a day in the future.

## Publishing

Along with the game, CI publishes `website/`: texts, pictures and highlights for the page about the game on [softcapgames.com](https://www.softcapgames.com/), which fetches them every night. With the secret `WEBSITE_TOKEN`, CI also starts that right after publishing, see [there](https://github.com/enr-beck/softcapgames-website#pages-of-the-games).

The game runs at <https://not-next-to-kevin.softcapgames.com/>, behind the Caddy of [quadrant-reign](https://github.com/enr-beck/quadrant-reign) on the same server. The old address <https://enr-beck.github.io/not-next-to-kevin/> shows the page from `src/move`. It hands the progress over in the link, as the code from `src/transfer.ts`. That part of a link is not sent to any server.

Setting it up, once:

1. **DNS:** `not-next-to-kevin.softcapgames.com` has an A record with the address of the server.
2. **Server:** The key belongs only to GitHub Actions and may only publish this game.

   ```bash
   ssh-keygen -t ed25519 -N "" -C not-next-to-kevin-deploy -f deploy_key
   scp deploy/setup.sh root@<server>:/root/kevin-setup.sh
   scp deploy_key.pub root@<server>:/root/kevin_deploy_key.pub
   ssh root@<server> bash /root/kevin-setup.sh /root/kevin_deploy_key.pub
   ```

3. **GitHub**, under Settings → Secrets and variables → Actions:

   | Name               | Kind     | Content                                                                                                 |
   | ------------------ | -------- | ------------------------------------------------------------------------------------------------------- |
   | `GAME_HOST`        | variable | address of the server                                                                                   |
   | `GAME_SSH_KEY`     | secret   | content of `deploy_key`, delete the file afterwards                                                     |
   | `GAME_KNOWN_HOSTS` | secret   | output of `ssh-keyscan -t ed25519 <server>`; compare the fingerprint with the known one first           |
   | `MOVED`            | variable | `true` as soon as the game works at the new address. Until then, the game also stays at the old address |

4. Actions → CI → Run workflow, after each change to these settings.

## License

[MIT](LICENSE): you may use, change and share everything here, including the characters and texts, as long as you keep the copyright notice.

The logo (`src/logo`) and the intro (`public/softcap-splash.js`) of Soft Cap Games are not part of that, all rights reserved. If you publish your own version of the game, please leave them out.

The fonts are not part of it either. Barlow, Barlow Semi Condensed, Bree Serif, Caprasimo, Caveat Brush, Fredoka, Londrina Solid and Patrick Hand are under the SIL Open Font License 1.1. The build puts their copyright and license texts into `licenses.txt`, next to the game.
