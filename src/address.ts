/* The address of the game, and the way there from the old one (src/move), which takes the progress along. */
import type { Language, Texts } from './lang/index.ts';
import { merge, readCode } from './transfer.ts';

export const ADDRESS = 'https://not-next-to-kevin.softcapgames.com/';
const WEBSITE = 'https://www.softcapgames.com/';
const PROGRESS = '#progress=';

/* The code from transfer.ts is behind the #, which browsers do not send to any server.
   puzzle: from a shared link such as #2026-12-28, without the # */
export const addressWith = (code: string, puzzle: string) =>
  ADDRESS + (code ? `${PROGRESS}${code}&${puzzle}` : puzzle && `#${puzzle}`);

/* Takes over the progress in the address and removes it there. Returns the number of puzzles taken,
   null for a code that is wrong or not complete. */
export async function takeFromAddress() {
  const { hash, pathname, search } = location;
  if (!hash.startsWith(PROGRESS)) return 0;
  const [code = '', puzzle] = hash.slice(PROGRESS.length).split('&');
  history.replaceState(null, '', pathname + search + (puzzle ? `#${puzzle}` : ''));
  const progress = await readCode(code);
  return progress && merge(progress);
}

/* In a tab of their own, so that the installed app does not turn into the website. */
export const legalLinks = ({ legal }: Texts, language: Language) => {
  const link = (page: string, text: string) =>
    `<a href="${WEBSITE}${language}/${page}/" target="_blank" rel="noopener">${text}</a>`;
  return `<p class="legal">${link('imprint', legal.imprint)} ${link('privacy', legal.privacy)}</p>`;
};
