/* Reminds you of the texts for softcapgames.com: a pull request with a new entry under "Added" also changes them, or
   says in its description why they stay as they are. Whether they are right is still up to whoever writes them.
   CI runs this on the merge commit of a pull request, with its description in PR_BODY. */
import { execFileSync } from 'node:child_process';
import { parseChangelog } from '../src/changelog.ts';

export const TEXTS = 'scripts/website-texts.ts';
const CHANGELOG = 'CHANGELOG.md';
const LINE = 'Website texts: not affected, because';

/* The new entries under "Added". Only their number per version counts, so that better words for an old entry are not
   a new one. If a version has more than before, those with new words are named. */
export function addedEntries(before: string, after: string) {
  const added = (changelog: string) =>
    new Map(
      parseChangelog(changelog).map(({ version, groups }) => [
        version,
        groups.filter(({ kind }) => kind === 'added').flatMap(({ entries }) => entries),
      ]),
    );
  const old = added(before);
  return [...added(after)].flatMap(([version, entries]) => {
    const known = old.get(version) ?? [];
    if (entries.length <= known.length) return [];
    const fresh = entries.filter((entry) => !known.includes(entry));
    return (fresh.length ? fresh : entries).map((entry) => `${version}: ${entry}`);
  });
}

/* Is there a line with a reason? One in a comment does not count, because nobody sees it. Neither does the
   placeholder, nor a single word such as "none". */
export function hasReason(description: string) {
  return description
    .replace(/<!--[\s\S]*?(?:-->|$)/g, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith(LINE))
    .map((line) => line.slice(LINE.length).replace(/<[^>]*>/g, ''))
    .some((reason) => (reason.match(/[\p{L}\p{N}]+/gu) ?? []).length > 1);
}

/* What is missing, or undefined if everything is fine */
export function reminder(change: {
  before: string;
  after: string;
  textsChanged: boolean;
  description: string;
}) {
  const entries = addedEntries(change.before, change.after);
  if (!entries.length || change.textsChanged || hasReason(change.description)) return undefined;
  return `New under "Added" in ${CHANGELOG}, but the texts for the website are unchanged:

${entries.map((entry) => `- ${entry}`).join('\n')}

Read ${TEXTS}. If something there is wrong now or missing, change it in this pull request.
If not, add this line to the description of the pull request, with your reason:

${LINE} <reason>`;
}

if (process.argv[1] === import.meta.filename) {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' });
  const missing = reminder({
    before: git('show', `HEAD^1:${CHANGELOG}`),
    after: git('show', `HEAD:${CHANGELOG}`),
    textsChanged: git('diff', '--name-only', 'HEAD^1', 'HEAD', '--', TEXTS) !== '',
    description: process.env.PR_BODY ?? '',
  });
  if (missing) {
    /* As an annotation, GitHub shows it on the page of the run, too. */
    const annotation = missing.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
    console.log(process.env.GITHUB_ACTIONS ? `::error::${annotation}` : missing);
    process.exitCode = 1;
  } else console.log('Nothing to do for the texts for the website.');
}
