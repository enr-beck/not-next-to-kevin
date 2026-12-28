/* All drawings as SVG text. Light comes from the top left. */
import { belongings } from './belongings.js';

const LOOKS = {
  kevin: {
    skin: '#f2c49b',
    dark: '#dba377',
    hair: '#c8642b',
    shirt: '#7cc4d8',
    cut: 'mop',
    extra: 'freckles',
  },
  gisela: {
    skin: '#f4d0b4',
    dark: '#dfae8c',
    hair: '#d9d5cf',
    shirt: '#8d5aa3',
    cut: 'bun',
    extra: 'glasses',
  },
  yusuf: {
    skin: '#c98e5e',
    dark: '#ab7144',
    hair: '#2b211e',
    shirt: '#3e4a57',
    cut: 'short',
    extra: 'beard',
  },
  ingrid: {
    skin: '#f6d3b6',
    dark: '#e2b08d',
    hair: '#e8b83e',
    shirt: '#d8483b',
    cut: 'bob',
    extra: 'headset',
  },
  bjoern: {
    skin: '#f3c8a5',
    dark: '#dca67d',
    hair: '#e3c077',
    shirt: '#2f6fae',
    cut: 'slick',
    extra: 'tie',
  },
  aylin: {
    skin: '#dba877',
    dark: '#c08a5a',
    hair: '#3a2430',
    shirt: '#f0a22e',
    cut: 'long',
    extra: 'earrings',
  },
  dieter: {
    skin: '#efbd98',
    dark: '#d59a72',
    hair: '#8b8078',
    shirt: '#7d8f4e',
    cut: 'bald',
    extra: 'moustache',
  },
  chantal: {
    skin: '#8a5636',
    dark: '#6f4228',
    hair: '#241815',
    shirt: '#e56f8c',
    cut: 'curls',
    extra: 'earrings',
  },
  timo: {
    skin: '#e8b48a',
    dark: '#cc9264',
    hair: '#6b4226',
    shirt: '#f3efe6',
    cut: 'cap',
    extra: 'none',
  },
  svetlana: {
    skin: '#f7d9c3',
    dark: '#e3b799',
    hair: '#9c2f2f',
    shirt: '#26736b',
    cut: 'bob',
    extra: 'glasses',
  },
  horst: {
    skin: '#e9af86',
    dark: '#cd8d62',
    hair: '#a9a29a',
    shirt: '#4668a8',
    cut: 'cap2',
    extra: 'moustache',
  },
  mei: {
    skin: '#f0cba0',
    dark: '#d8aa7a',
    hair: '#1f2230',
    shirt: '#6cb06a',
    cut: 'fringe',
    extra: 'glasses',
  },
};

const back = {
  long: (h) => `<path d="M17 30c-2-20 48-20 46 0l3 34H14z" fill="${h}"/>`,
  curls: (h) =>
    `<g fill="${h}"><circle cx="22" cy="26" r="11"/><circle cx="58" cy="26" r="11"/><circle cx="18" cy="41" r="10"/><circle cx="62" cy="41" r="10"/><circle cx="40" cy="17" r="14"/></g>`,
  bob: (h) => `<path d="M17 32c0-26 46-26 46 0v18c0 4-46 4-46 0z" fill="${h}"/>`,
  bun: (h) => `<circle cx="40" cy="9" r="8" fill="${h}"/>`,
  fringe: (h) => `<path d="M18 32c0-26 44-26 44 0v24H18z" fill="${h}"/>`,
};
const front = {
  mop: (h) =>
    `<path d="M20 30c-5-20 12-25 22-20 14-3 23 7 18 20-4-7-8-9-13-9-3 5-20 1-27 9z" fill="${h}"/>`,
  bun: (h) => `<path d="M20 33c-2-26 42-26 40 0-6-13-14-16-20-16s-14 3-20 16z" fill="${h}"/>`,
  short: (h) =>
    `<path d="M21 30c-3-22 41-22 38 0-3-6-5-9-8-10-7 2-15 2-22 0-3 1-5 4-8 10z" fill="${h}"/>`,
  bob: (h) => `<path d="M20 34c0-24 40-24 40 0-3-9-8-13-14-15-5 6-17 9-26 15z" fill="${h}"/>`,
  slick: (h) => `<path d="M21 28c-1-20 34-22 39-8 1 3 0 6-1 8-7-9-24-3-38 0z" fill="${h}"/>`,
  long: (h) => `<path d="M20 36c-2-26 42-26 40 0-3-10-10-16-20-18-10 2-17 8-20 18z" fill="${h}"/>`,
  bald: (h) => `<path d="M20 36c-3-6-2-11 1-14l2 12zm40 0c3-6 2-11-1-14l-2 12z" fill="${h}"/>`,
  curls: (h) => `<path d="M21 31c0-20 38-20 38 0-6-8-32-8-38 0z" fill="${h}"/>`,
  cap: (h) =>
    `<path d="M20 34v-7h40v7l-3-5H23z" fill="${h}"/><path d="M19 27C19 5 61 5 61 27z" fill="#d8483b"/><path d="M38 21h30c4 0 4 6 0 6H38z" fill="#a83229"/>`,
  cap2: (h) =>
    `<path d="M20 36v-9h40v9l-3-6H23z" fill="${h}"/><path d="M19 27C19 9 61 9 61 27z" fill="#33507f"/><path d="M19 23h42v5H19z" fill="#253c62"/>`,
  fringe: (h) => `<path d="M20 31c-2-24 42-24 40 0-8 2-32 2-40 0z" fill="${h}"/>`,
};
const extras = {
  none: () => '',
  freckles: (l) =>
    `<g fill="${l.dark}"><circle cx="28" cy="42" r="1.2"/><circle cx="31" cy="44" r="1.2"/><circle cx="52" cy="42" r="1.2"/><circle cx="49" cy="44" r="1.2"/></g>`,
  glasses: () =>
    '<g fill="#ffffff55" stroke="#2b2328" stroke-width="2"><circle cx="32" cy="37" r="6"/><circle cx="48" cy="37" r="6"/><path d="M38 37h4" fill="none"/></g>',
  beard: (l) =>
    `<path d="M21 40c1 24 37 24 38 0-4 5-9 4-12 3-4-1-10-1-14 0-3 1-8 2-12-3z" fill="${l.hair}"/>`,
  moustache: (l) =>
    `<path d="M29 46c3-5 9-4 11-2 2-2 8-3 11 2-5 1-8 1-11-1-3 2-6 2-11 1z" fill="${l.hair}"/>`,
  tie: () => '<path d="M37 62h6l3 18H34z" fill="#d8483b"/>',
  earrings: () =>
    '<g fill="#ffd45c"><circle cx="19" cy="45" r="3"/><circle cx="61" cy="45" r="3"/></g>',
  headset: () =>
    '<path d="M19 36C17 8 63 8 61 36" fill="none" stroke="#2b2328" stroke-width="3"/><rect x="15" y="32" width="7" height="12" rx="3" fill="#2b2328"/><path d="M19 43q2 10 14 9" fill="none" stroke="#2b2328" stroke-width="2"/>',
};
const mouths = {
  calm: '<path d="M35 50h10" />',
  happy: '<path d="M32 48q8 9 16 0" />',
  sad: '<path d="M33 53q7-7 14 0" />',
  cheer: '<path d="M32 46h16q-1 10-8 10t-8-10z" fill="#7a2230" stroke-linejoin="round" />',
};

/* Raised arms, only for cheering */
const arms = (l) =>
  [
    [16, 6],
    [64, 74],
  ]
    .map(
      ([shoulder, hand]) =>
        `<g class="arm"><path d="M${shoulder} 72L${hand} 44" stroke="${l.shirt}" stroke-width="10" stroke-linecap="round"/><circle cx="${hand}" cy="37" r="5" fill="${l.skin}"/></g>`,
    )
    .join('');

/* The classes are for src/motion.css. The beat gives everyone a rhythm of their own. */
export function person(id, mood = 'calm') {
  const l = LOOKS[id];
  const beat = Object.keys(LOOKS).indexOf(id);
  const tie = l.extra === 'tie';
  const beard = l.extra === 'beard';
  const brows = mood === 'sad' ? '<path d="M27 30l8 3M53 30l-8 3"/>' : '';
  return `<svg viewBox="0 0 80 80" aria-hidden="true" class="person" style="--beat: ${beat}">
    <g class="head">${back[l.cut]?.(l.hair) ?? ''}</g>
    <path d="M8 80c0-17 14-21 32-21s32 4 32 21z" fill="${l.shirt}"/>
    <path d="M52 60c13 2 20 7 20 20H56z" fill="#0002"/>
    <path d="M33 52h14v9q-7 7-14 0z" fill="${l.dark}"/>
    ${tie ? extras.tie() : ''}${mood === 'cheer' ? arms(l) : ''}
    <g class="head"><circle cx="20" cy="38" r="4" fill="${l.dark}"/><circle cx="60" cy="38" r="4" fill="${l.dark}"/>
    <path d="M21 32c0-20 38-20 38 0 0 16-7 26-19 26S21 48 21 32z" fill="${l.skin}"/>
    ${beard ? extras.beard(l) : ''}${front[l.cut](l.hair)}
    <g class="look"><g class="eyes" fill="#2b2328"><circle cx="32" cy="37" r="2.4"/><circle cx="48" cy="37" r="2.4"/></g>
    <g fill="none" stroke="${beard ? '#f6e3d3' : '#2b2328'}" stroke-width="2.4" stroke-linecap="round">${mouths[mood]}</g>
    <g fill="none" stroke="#2b2328" stroke-width="2.4" stroke-linecap="round">${brows}</g>
    ${beard || tie ? '' : extras[l.extra](l)}</g></g></svg>`;
}

/* Tall belongings reach above the drawing. who: the person at the desk, or nobody */
export const desk = (
  who,
) => `<svg viewBox="0 0 100 40" overflow="visible" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
  <path d="M6 14h88v7H6z" fill="#e0a45c"/><path d="M6 21h88v4H6z" fill="#b67a38"/>
  <path d="M10 25h22v15H10zM84 25h6v15h-6z" fill="#c98b47"/><path d="M12 31h18v1.500H12z" fill="#8f5c27"/>
  ${belongings(who)}</svg>`;

export const objects = {
  meeting: `<svg viewBox="0 0 160 80" aria-hidden="true"><path d="M4 6h152v68H4z" fill="#7a4a22"/><path d="M8 10h144v60H8z" fill="#cfe9ea"/><path d="M14 10h22L20 70H8V34z" fill="#fff8"/><path d="M52 16h56v24H52z" fill="#fff"/><path d="M57 34l12-8 10 4 22-11" fill="none" stroke="#e8462f" stroke-width="3"/><g fill="#39424e"><rect x="38" y="44" width="16" height="22" rx="5"/><rect x="72" y="44" width="16" height="22" rx="5"/><rect x="106" y="44" width="16" height="22" rx="5"/></g><path d="M28 52h104v8H28z" fill="#e0a45c"/><path d="M28 60h104v4H28z" fill="#b67a38"/><path d="M128 10h24v60h-24z" fill="#9b6230"/><circle cx="133" cy="42" r="2.500" fill="#ffd45c"/></svg>`,
  printer: `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M24 8h32v24H24z" fill="#fff"/><path d="M29 15h22v2H29zM29 21h16v2H29z" fill="#9aa3ad"/><rect x="10" y="28" width="60" height="32" rx="5" fill="#dfe3e6"/><path d="M50 28h15a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H50z" fill="#bcc4ca"/><path d="M20 48h40v5H20z" fill="#39424e"/><g class="sheet"><path d="M24 51h32l4 18H20z" fill="#fff"/><path d="M28 58h22v2H28z" fill="#9aa3ad"/></g><circle class="lamp" cx="60" cy="37" r="3.5" fill="#e8462f"/><path d="M16 35h14v5H16z" fill="#8bd0c0"/></svg>`,
  coffee: `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M16 12h48v12H16z" fill="#b9322a"/><path d="M16 24h16v40H16z" fill="#d8483b"/><path d="M12 62h56v9H12z" fill="#8f231d"/><path d="M42 24h14v7H42z" fill="#39424e"/><path d="M38 40h24v18a5 5 0 0 1-5 5H43a5 5 0 0 1-5-5z" fill="#d6eef0"/><path d="M38 47h24v11a5 5 0 0 1-5 5H43a5 5 0 0 1-5-5z" fill="#5b3420"/><path d="M62 44h5v10h-5" fill="none" stroke="#39424e" stroke-width="3"/><circle cx="24" cy="33" r="3" fill="#ffd45c"/><g class="steam" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round">${[44, 50, 56].map((x) => `<path opacity="0" d="M${x} 37q-4-5 0-10t0-10"/>`).join('')}</g></svg>`,
  palm: `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M38 28h5l2 30h-9z" fill="#8f5c27"/><g fill="#3f9a4d"><path d="M40 30C30 12 16 12 8 24c12-4 22-2 32 6z"/><path d="M40 30C32 24 14 28 12 46c8-12 18-14 28-16z"/></g><g fill="#2c7a3d"><path d="M40 30C50 12 64 12 72 24c-12-4-22-2-32 6z"/><path d="M40 30c8-6 26-2 28 16-8-12-18-14-28-16z"/></g><path d="M40 30C34 18 36 8 42 3c4 8 4 18-2 27z" fill="#58b565"/><path d="M24 54h32l-5 22H29z" fill="#e2703a"/><path d="M43 54h13l-5 22h-8z" fill="#bd5525"/><path d="M22 52h36v6H22z" fill="#f08a52"/></svg>`,
  boss: `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M8 6h64v68H8z" fill="#7a4a22"/><path d="M12 10h56v64H12z" fill="#9b6230"/><path d="M18 16h44v26H18z" fill="#cfe9ea"/><path d="M29 42c0-9 22-9 22 0z" fill="#2b2d42"/><path d="M34 25c0-9 12-9 12 0v5c0 7-12 7-12 0z" fill="#efbd98"/><path d="M33 25l6 2M47 25l-6 2" stroke="#2b2328" stroke-width="1.8"/><path d="M37 33q3-2 6 0" fill="none" stroke="#2b2328" stroke-width="1.5"/><path d="M28 48h24v7H28z" fill="#ffd45c"/><circle cx="60" cy="58" r="3" fill="#ffd45c"/></svg>`,
};

/* The lever is pressed down in src/motion.js. */
export const punch = `<svg viewBox="0 0 80 50" aria-hidden="true"><path d="M8 38h64v9H8z" fill="#2b2d42"/><path d="M18 24h10v16H18zM52 24h10v16H52z" fill="#8d97a3"/><path class="lever" d="M10 14h60a5 5 0 0 1 5 5v7H5v-7a5 5 0 0 1 5-5z" fill="#d8483b"/></svg>`;
