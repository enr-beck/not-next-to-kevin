# CLAUDE.md

## Changelog

The game shows `CHANGELOG.md` and `CHANGELOG.de.md` under “What’s new?”.

- **Every pull request with visible changes** to the interface or the mechanics adds the next patch version at the top of both files (`0.1.25` → `0.1.26`). All others get no entry and no version: refactoring, tests, CI, build, dependencies, README, planning, license and this file.
- **A new minor version** only if Enrico asks for it.
- **Heading:** `## [0.1.26] - 2026-12-28 14:05 UTC - Short title`, with the time in UTC (`date -u '+%F %H:%M'`). Below it, only as needed and in this order, `### Added`, `### Changed`, `### Fixed`, in German `### Neu`, `### Geändert`, `### Behoben`. Anything removed belongs to “Changed”.
- **Both files** have the same versions, times and groups, and the same number of entries per group. Only the English entries end with the link to the pull request, which the game hides.
- **Entries** are short and written for players, in the words of the game and without names of files or functions. They do not give away what players should discover themselves.
- **Highlights:** Big new things get `<!-- highlight -->` directly below the heading, only in `CHANGELOG.md`: new content, art styles or ways to play, but no fixes, balancing, small conveniences or anything about the intro. softcapgames.com shows the newest three with their title and first entry, so that entry has to make sense on its own.
- **Several open pull requests:** whoever is merged first keeps the number. The others fetch `main`, leave its entries unchanged and put their own on top with a new number and time.
- The version is only in the changelogs. It has nothing to do with the editions of the puzzles, saved games or links.

`npm test` checks the format of both files and compares them.

## Page on softcapgames.com

The website shows a page about the game. Everything on it comes from here: `scripts/website-texts.ts` has the texts, `scripts/website.ts` takes the pictures. CI publishes both with the game, and the website fetches them every night.

If a change makes these texts wrong or adds something players should know before they start, change them in the same pull request, in both languages. Take numbers from the code instead of writing them down.

A check reminds you of this. It fails if a pull request adds an entry under “Added” to `CHANGELOG.md` and leaves `scripts/website-texts.ts` unchanged. **Read the texts first**, in both languages. Only if they are still right and nothing is missing, put this on a line of its own into the description of the pull request, with the real reason:

```
Website texts: not affected, because <reason>
```

## Branches

Branch names always start with a prefix that says what kind of change it is, such as `fix/` or `feature/`, followed by a short description: `fix/dark-mode-dialogs`, `feature/free-play`.

This also applies to Claude sessions: use such a name instead of a preassigned one like `claude/project-thread-…`.
