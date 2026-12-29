/* The page at the old address (GitHub Pages). It shows the way to the new one and takes the progress along.
   Whoever has none, or has already moved, goes there right away. */
import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/patrick-hand/latin-400.css';
import './move.css';
import { ADDRESS, addressWith, legalLinks } from '../address.ts';
import { person } from '../art.ts';
import { isLanguage, languages, preferredLanguage } from '../lang/index.ts';
import { load, save } from '../store.ts';
import { writeCode } from '../transfer.ts';

/* Replaces the offline copy of the game, which would otherwise still start without a network */
navigator.serviceWorker?.register('./service-worker.js', { updateViaCache: 'none' }).catch(() => {
  /* No network, or not allowed here */
});

/* Null if this browser cannot pack it */
const code = await writeCode().catch(() => null);
const target = addressWith(code ?? '', location.hash.slice(1));

if (code === '' || (code && load('moved'))) location.replace(target);
else show();

function show() {
  const saved = load('language');
  const language = isLanguage(saved) ? saved : preferredLanguage(navigator.languages);
  const { title, moved: t, transfer, copied } = languages[language];
  document.documentElement.lang = language;
  document.title = title;
  document.querySelector('main')!.innerHTML = `${person('kevin', 'happy')}
    <h1>${t.title}</h1>
    <p>${code ? t.text : t.failed}</p>
    <a id="go" href="${ADDRESS}">${code ? t.go : t.plain}</a>
    <p>${ADDRESS.replace(/^https:|\//g, '')}</p>
    ${code ? `<div id="app"><p>${t.app}</p><textarea readonly rows="2" aria-label="${transfer.code}">${code}</textarea><button type="button">${transfer.copy}</button></div>` : ''}
    ${legalLinks(languages[language], language)}`;
  const go = document.querySelector<HTMLAnchorElement>('#go')!;
  go.href = target;
  go.onclick = () => save('moved', !!code);
  const copy = document.querySelector('button');
  if (copy)
    copy.onclick = async () => {
      document.querySelector('textarea')!.select();
      try {
        await navigator.clipboard.writeText(code!);
        copy.textContent = copied;
      } catch {
        /* The code stays selected, so it can be copied by hand. */
      }
    };
}
