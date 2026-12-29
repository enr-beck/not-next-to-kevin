/* "What's new?": the versions from CHANGELOG.md and CHANGELOG.de.md, page by page and grouped by day. */
import { addDays, localDay } from './puzzle.js';
import { load, save } from './store.js';

const PER_PAGE = 10;
const HEADING = /^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC - (\S.*)$/;
const PULL_REQUESTS = /\s*\(\[#\d+\]\([^)]*\)(?:, \[#\d+\]\([^)]*\))*\)$/;
/* The groups of both files, in their order. Colour and icon depend on the kind. */
export const KINDS = {
  Added: 'added',
  Changed: 'changed',
  Fixed: 'fixed',
  Neu: 'added',
  Geändert: 'changed',
  Behoben: 'fixed',
};

/* Newest first, as in the file. The links to pull requests at the end of the entries are left out. */
export function parseChangelog(markdown) {
  const versions = [];
  for (const line of markdown.split(/\r?\n/)) {
    const [, version, date, time, title] = HEADING.exec(line) ?? [];
    const groups = versions.at(-1)?.groups;
    if (version) versions.push({ version, time: `${date}T${time}Z`, title, groups: [] });
    else if (line.startsWith('### ')) groups?.push({ kind: KINDS[line.slice(4)], entries: [] });
    else if (line.startsWith('- '))
      groups?.at(-1)?.entries.push(line.slice(2).trim().replace(PULL_REQUESTS, ''));
  }
  return versions;
}

/* Bold, code and links from Markdown. Everything else stays plain text, HTML too. */
export const entryHtml = (entry) =>
  entry
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/`(.+?)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

/* Is version a newer than version b? */
export function newer(a, b) {
  const [x, y] = [a, b].map((version) => version.split('.').map(Number));
  const i = x.findIndex((n, j) => n !== y[j]);
  return i >= 0 && x[i] > y[i];
}

/* The versions since the last look at "What's new?" */
export const unread = (versions) =>
  versions.filter(({ version }) => newer(version, load('seenVersion') ?? '0.0.0'));
export const markRead = (versions) => save('seenVersion', versions[0].version);

const ICONS = {
  added: 'M8 2.5v11M2.5 8h11',
  changed: 'M2 5.500h11M9.500 2 13 5.500M14 10.500H3M6.500 14 3 10.500',
  fixed: 'M2.500 8.500l3.500 3.500 7.500-8',
};
const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" /></svg>`;

/* t: texts, language: that of the texts, versions: from parseChangelog, spoken: their language,
   which is another one if there is no changelog in that of the game */
export function showChangelog({ t: { changelog: t, date }, language, versions, spoken }) {
  const dialog = document.getElementById('changelog');
  /* They stay marked until the dialog closes. */
  const fresh = new Set(unread(versions));
  markRead(versions);
  const pages = Math.ceil(versions.length / PER_PAGE);
  let page = 0;

  const icon = (kind, label = '') =>
    `<i class="${kind}" ${label && `role="img" aria-label="${label}"`}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ICONS[kind]}" /></svg></i>`;
  /* The day where the player is, not the one in UTC */
  const today = localDay();
  const dayName = (day) =>
    day === today ? t.today : day === addDays(today, -1) ? t.yesterday : date(day);
  const timeOf = (moment) => moment.toLocaleTimeString(language, { timeStyle: 'short' });

  const versionHtml = (v) => `<details ${v === versions[0] ? 'open' : ''}>
      <summary><div><h4 lang="${spoken}">${entryHtml(v.title)}</h4>
        <div class="facts">${fresh.has(v) ? `<b>${t.unread}</b>` : ''}<time datetime="${v.time}">${timeOf(new Date(v.time))}</time>
        <span>${v.version}</span><span class="kinds">${v.groups.map(({ kind }) => icon(kind, t.kinds[kind])).join('')}</span></div></div></summary>
      ${v.groups
        .map(
          ({ kind, entries }) => `<h5 class="${kind}">${icon(kind)}${t.kinds[kind]}</h5>
      <ul lang="${spoken}">${entries.map((entry) => `<li>${entryHtml(entry)}</li>`).join('')}</ul>`,
        )
        .join('')}</details>`;

  dialog.innerHTML = `<h2 id="changelog-title">${t.title}</h2>
    <div id="versions"></div>
    <div class="month" ${pages > 1 ? '' : 'hidden'}>
      <button type="button" id="versions-newer" aria-label="${t.newer}" title="${t.newer}">${arrow('M15 5l-7 7 7 7')}</button>
      <span id="versions-page" aria-live="polite"></span>
      <button type="button" id="versions-older" aria-label="${t.older}" title="${t.older}">${arrow('M9 5l7 7-7 7')}</button>
    </div>
    <form method="dialog"><button class="main">${t.close}</button></form>`;
  const [list, back, on] = ['', '-newer', '-older'].map((id) =>
    document.getElementById(`versions${id}`),
  );

  const draw = () => {
    const days = Map.groupBy(versions.slice(page * PER_PAGE, (page + 1) * PER_PAGE), ({ time }) =>
      localDay(new Date(time)),
    );
    list.innerHTML = [...days]
      .map(([day, all]) => `<h3>${dayName(day)}</h3>${all.map(versionHtml).join('')}`)
      .join('');
    list.scrollTop = 0;
    document.getElementById('versions-page').textContent = t.page(page + 1, pages);
    back.disabled = page === 0;
    on.disabled = page === pages - 1;
  };
  const turn = (by) => {
    page += by;
    draw();
    /* A disabled button would lose the focus. */
    if (back.disabled) on.focus();
    else if (on.disabled) back.focus();
  };
  back.onclick = () => turn(-1);
  on.onclick = () => turn(1);
  draw();
  if (!dialog.open) dialog.showModal();
  list.scrollTop = 0;
}
