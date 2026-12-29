/* All drawings as SVG text. Light comes from the top left. */
import { belongings } from './belongings.ts';
import type { ObjectKind, Person } from './rules.ts';

export type Mood = 'calm' | 'happy' | 'sad' | 'cheer';
type Cut =
  | 'bald'
  | 'beanie'
  | 'bob'
  | 'bun'
  | 'cap'
  | 'cap2'
  | 'curls'
  | 'fringe'
  | 'long'
  | 'mop'
  | 'ponytail'
  | 'quiff'
  | 'short'
  | 'slick'
  | 'spiky'
  | 'topknot'
  | 'toque'
  | 'tufts';
type Extra =
  | 'beard'
  | 'bushy'
  | 'cheeks'
  | 'earrings'
  | 'freckles'
  | 'glasses'
  | 'headTorch'
  | 'headset'
  | 'microphone'
  | 'moustache'
  | 'none'
  | 'sunglasses';
type Outfit =
  | 'blazer'
  | 'hawaii'
  | 'jumper'
  | 'neckerchief'
  | 'scarf'
  | 'stethoscope'
  | 'tie'
  | 'turtleneck'
  | 'waistcoat';
interface Look {
  skin: string;
  dark: string;
  hair: string;
  shirt: string;
  cut: Cut;
  extra: Extra;
  outfit?: Outfit;
}
/* Draws something in the colour of the hair */
type Hair = (color: string) => string;

const LOOKS: Record<Person, Look> = {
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
    extra: 'none',
    outfit: 'tie',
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
  renate: {
    skin: '#f6cdb0',
    dark: '#e0a888',
    hair: '#7a4a30',
    shirt: '#eef1f3',
    cut: 'toque',
    extra: 'cheeks',
    outfit: 'neckerchief',
  },
  juergen: {
    skin: '#dd9a68',
    dark: '#bf7b4b',
    hair: '#eef1f3',
    shirt: '#1f9e94',
    cut: 'tufts',
    extra: 'sunglasses',
    outfit: 'hawaii',
  },
  priya: {
    skin: '#b5764a',
    dark: '#965c35',
    hair: '#241a2a',
    shirt: '#4b5a78',
    cut: 'ponytail',
    extra: 'none',
    outfit: 'scarf',
  },
  torben: {
    skin: '#f3c8a5',
    dark: '#dca67d',
    hair: '#8a5a32',
    shirt: '#2b2d42',
    cut: 'quiff',
    extra: 'microphone',
    outfit: 'turtleneck',
  },
  olaf: {
    skin: '#efbd98',
    dark: '#d59a72',
    hair: '#5b2d14',
    shirt: '#b9322a',
    cut: 'bald',
    extra: 'bushy',
    outfit: 'waistcoat',
  },
  fatou: {
    skin: '#7a4a2e',
    dark: '#5f3721',
    hair: '#1d1517',
    shirt: '#e9b12c',
    cut: 'topknot',
    extra: 'none',
    outfit: 'blazer',
  },
  leif: {
    skin: '#f7d9c3',
    dark: '#e3b799',
    hair: '#e3c077',
    shirt: '#6cb06a',
    cut: 'beanie',
    extra: 'none',
    outfit: 'jumper',
  },
  beate: {
    skin: '#e8b48a',
    dark: '#cc9264',
    hair: '#a5533f',
    shirt: '#8fd0e6',
    cut: 'spiky',
    extra: 'headTorch',
    outfit: 'stethoscope',
  },
};

const back: Partial<Record<Cut, Hair>> = {
  long: (h) => `<path d="M17 30c-2-20 48-20 46 0l3 34H14z" fill="${h}"/>`,
  curls: (h) =>
    `<g fill="${h}"><circle cx="22" cy="26" r="11"/><circle cx="58" cy="26" r="11"/><circle cx="18" cy="41" r="10"/><circle cx="62" cy="41" r="10"/><circle cx="40" cy="17" r="14"/></g>`,
  bob: (h) => `<path d="M17 32c0-26 46-26 46 0v18c0 4-46 4-46 0z" fill="${h}"/>`,
  bun: (h) => `<circle cx="40" cy="9" r="8" fill="${h}"/>`,
  fringe: (h) => `<path d="M18 32c0-26 44-26 44 0v24H18z" fill="${h}"/>`,
  toque: (h) =>
    `<g fill="${h}"><circle cx="21" cy="33" r="7"/><circle cx="59" cy="33" r="7"/><circle cx="20" cy="43" r="6"/><circle cx="60" cy="43" r="6"/></g>`,
  topknot: (h) => `<path d="M27 11C21-2 34 0 40 0s19-2 13 11l-4 6H31z" fill="${h}"/>`,
  beanie: (h) =>
    `<path d="M18 28h44l2 22q-5 5-9 2V34H25v18q-4 3-9-2z" fill="${h}"/><circle cx="40" cy="5" r="5" fill="#ffd45c"/>`,
  ponytail: (h) => `<path d="M50 14c7-13 26-9 26 9 0 9-4 15-10 18 2-8 1-15-8-18z" fill="${h}"/>`,
};
const front: Record<Cut, Hair> = {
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
  toque: () =>
    '<path d="M21 20C9 19 10 5 22 6c3-7 14-7 18-3 4-4 15-4 18 3 12-1 13 13 1 14z" fill="#fff"/><path d="M20 17h40v11H20z" fill="#dfe3e6"/>',
  tufts: (h) =>
    `<path d="M21 37c-8-3-7-14 0-17l3 9zM59 37c8-3 7-14 0-17l-3 9z" fill="${h}"/><path d="M34 19c-1-7 4-11 11-10-3 2-2 4 1 5-3 0-4 2-4 4z" fill="${h}"/>`,
  topknot: (h) =>
    `<path d="M20 33c-2-24 42-24 40 0-5-10-12-14-20-14s-15 4-20 14z" fill="${h}"/><path d="M29 11h22v4.500H29z" fill="#e8462f"/>`,
  beanie: () =>
    '<path d="M19 26C19 4 61 4 61 26z" fill="#8d5aa3"/><path d="M26 13l4 5 4-5 6 5 6-5 4 5 4-5" fill="none" stroke="#fff" stroke-width="2.200"/><path d="M17 22h46v9H17z" fill="#f3efe6"/>',
  spiky: (h) =>
    `<path d="M20 34l-6-6 6-2-4-8 8 1-1-9 8 5 4-9 6 8 7-7 2 9 8-3-2 9 7 1-4 6 3 5-4 1c-3-6-6-9-9-10H30c-4 1-7 5-10 9z" fill="${h}"/>`,
  ponytail: (h) =>
    `<path d="M20 34c-3-27 43-28 40 0-2-7-5-11-9-14-7 7-20 7-31 14z" fill="${h}"/><circle cx="55" cy="15" r="3.500" fill="#ffd45c"/>`,
  quiff: (h) =>
    `<path d="M21 32c-3-8-2-14 2-17C24 4 44-1 60 5c-3 1-4 2-4 4 5 5 5 14 3 23-2-7-3-10-6-12-9 3-18 3-26 0-3 2-4 6-6 12z" fill="${h}"/>`,
};
const extras: Partial<Record<Extra, (look: Look) => string>> = {
  none: () => '',
  freckles: (l) =>
    `<g fill="${l.dark}"><circle cx="28" cy="42" r="1.2"/><circle cx="31" cy="44" r="1.2"/><circle cx="52" cy="42" r="1.2"/><circle cx="49" cy="44" r="1.2"/></g>`,
  glasses: () =>
    '<g fill="#ffffff55" stroke="#2b2328" stroke-width="2"><circle cx="32" cy="37" r="6"/><circle cx="48" cy="37" r="6"/><path d="M38 37h4" fill="none"/></g>',
  moustache: (l) =>
    `<path d="M29 46c3-5 9-4 11-2 2-2 8-3 11 2-5 1-8 1-11-1-3 2-6 2-11 1z" fill="${l.hair}"/>`,
  cheeks: () =>
    '<g fill="#f59ab0"><circle cx="27" cy="45" r="3"/><circle cx="53" cy="45" r="3"/></g>',
  sunglasses: () =>
    '<path d="M20 34h40" fill="none" stroke="#2b2328" stroke-width="2.4"/><path d="M23 33h15c1 9-3 12-8 12s-8-4-7-12zM42 33h15c1 8-2 12-7 12s-9-3-8-12z" fill="#2b2328"/><path d="M27 40l4-4M46 40l4-4" fill="none" stroke="#fff" stroke-width="1.6"/>',
  bushy: () =>
    '<path d="M46 52l12 5" fill="none" stroke="#2b2328" stroke-width="2.600"/><path d="M56 51h9v6c0 5-9 5-9 0z" fill="#7a4a22"/>',
  headTorch: () =>
    '<path d="M20 26q20-6 40 0v5q-20-6-40 0z" fill="#39424e"/><circle cx="40" cy="24" r="7.500" fill="#39424e"/><circle cx="40" cy="24" r="5" fill="#ffe08a"/>',
  microphone: () =>
    '<rect x="57" y="31" width="7" height="13" rx="3" fill="#2b2328"/><path d="M60 43q-2 9-11 10" fill="none" stroke="#2b2328" stroke-width="2"/><circle cx="48" cy="53" r="2.4" fill="#2b2328"/>',
  earrings: () =>
    '<g fill="#ffd45c"><circle cx="19" cy="45" r="3"/><circle cx="61" cy="45" r="3"/></g>',
  headset: () =>
    '<path d="M19 36C17 8 63 8 61 36" fill="none" stroke="#2b2328" stroke-width="3"/><rect x="15" y="32" width="7" height="12" rx="3" fill="#2b2328"/><path d="M19 43q2 10 14 9" fill="none" stroke="#2b2328" stroke-width="2"/>',
};
/* Below the hair and the mouth. The bushy one comes with a pipe, which is in `extras`. */
const beards: Partial<Record<Extra, Hair>> = {
  beard: (h) =>
    `<path d="M21 40c1 24 37 24 38 0-4 5-9 4-12 3-4-1-10-1-14 0-3 1-8 2-12-3z" fill="${h}"/>`,
  bushy: (h) =>
    `<path d="M19 36c-3 14 0 24 7 30l4-1 4 6 6-3 6 3 4-6 4 1c7-6 10-16 7-30-4 7-9 8-14 6-4-2-10-2-14 0-5 2-10 1-14-6z" fill="${h}"/>`,
};
/* On the chest and around the neck, behind the head */
const outfits: Record<Outfit, () => string> = {
  tie: () => '<path d="M37 62h6l3 18H34z" fill="#d8483b"/>',
  neckerchief: () =>
    '<path d="M27 58q13 9 26 0l1 6q-14 9-28 0z" fill="#d8483b"/><path d="M38 65l-7 9 8-2 3-6zM42 65l7 8-8-1-2-6z" fill="#b9322a"/><g fill="#39424e"><circle cx="24" cy="74" r="1.800"/><circle cx="56" cy="74" r="1.800"/></g>',
  hawaii: () =>
    '<path d="M27 59l13 4-6 12zM53 59l-13 4 6 12z" fill="#fff"/><g fill="#ffd45c"><circle cx="17" cy="72" r="5"/><circle cx="63" cy="72" r="5"/><circle cx="28" cy="79" r="4"/><circle cx="53" cy="79" r="4"/></g><g fill="#e8462f"><circle cx="17" cy="72" r="2"/><circle cx="63" cy="72" r="2"/></g>',
  scarf: () =>
    '<path d="M48 62l12 1 3 17H49z" fill="#b8336a"/><path d="M13 58c0-10 12-13 27-13s27 3 27 13-12 14-27 14-27-4-27-14z" fill="#d6457f"/><path d="M15 62q25 11 50 0" fill="none" stroke="#ffd45c" stroke-width="3"/><path d="M50 75h13" stroke="#ffd45c" stroke-width="3"/>',
  waistcoat: () =>
    '<path d="M22 61l10 19H12l2-16zM58 61L48 80h20l-2-16z" fill="#39424e"/><circle cx="60" cy="72" r="3.500" fill="#ffd45c"/>',
  blazer: () =>
    '<path d="M30 58l10 22 10-22-10 5z" fill="#fff"/><path d="M30 57l-8 8 6 3-2 4 12 8h2zM50 57l8 8-6 3 2 4-12 8h-2z" fill="#d08c1c"/>',
  jumper: () =>
    '<path d="M29 58q11 8 22 0l1 5q-12 8-24 0z" fill="#f3efe6"/><path d="M12 74l6-5 6 5 6-5 5 5 5-5 5 5 5-5 6 5 6-5 6 5" fill="none" stroke="#f3efe6" stroke-width="2.400"/>',
  stethoscope: () =>
    '<path d="M32 58l8 9 8-9 4 2-12 14-12-14z" fill="#fff"/><path d="M29 59c-2 10 3 14 9 15M51 59c2 9 0 12-3 14" fill="none" stroke="#39424e" stroke-width="2.200"/><circle cx="47" cy="74" r="3.500" fill="#9aa3ad"/>',
  turtleneck: () =>
    '<path d="M27 53h26l2 11q-15 6-30 0z" fill="#454a66"/><path d="M27 58q13 5 26 0" fill="none" stroke="#2b2d42" stroke-width="1.600"/>',
};
const mouths: Record<Mood, string> = {
  calm: '<path d="M35 50h10" />',
  happy: '<path d="M32 48q8 9 16 0" />',
  sad: '<path d="M33 53q7-7 14 0" />',
  cheer: '<path d="M32 46h16q-1 10-8 10t-8-10z" fill="#7a2230" stroke-linejoin="round" />',
};

/* Raised arms, only for cheering */
const arms = (l: Look) =>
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
export function person(id: Person, mood: Mood = 'calm') {
  const l = LOOKS[id];
  const beat = Object.keys(LOOKS).indexOf(id);
  const beard = beards[l.extra];
  const brows = mood === 'sad' ? '<path d="M27 30l8 3M53 30l-8 3"/>' : '';
  return `<svg viewBox="0 0 80 80" aria-hidden="true" class="person" style="--beat: ${beat}">
    <g class="head">${back[l.cut]?.(l.hair) ?? ''}</g>
    <path d="M8 80c0-17 14-21 32-21s32 4 32 21z" fill="${l.shirt}"/>
    <path d="M52 60c13 2 20 7 20 20H56z" fill="#0002"/>
    <path d="M33 52h14v9q-7 7-14 0z" fill="${l.dark}"/>
    ${l.outfit ? outfits[l.outfit]() : ''}${mood === 'cheer' ? arms(l) : ''}
    <g class="head"><circle cx="20" cy="38" r="4" fill="${l.dark}"/><circle cx="60" cy="38" r="4" fill="${l.dark}"/>
    <path d="M21 32c0-20 38-20 38 0 0 16-7 26-19 26S21 48 21 32z" fill="${l.skin}"/>
    ${beard?.(l.hair) ?? ''}${front[l.cut](l.hair)}
    <g class="look"><g class="eyes" fill="#2b2328"><circle cx="32" cy="37" r="2.4"/><circle cx="48" cy="37" r="2.4"/></g>
    <g fill="none" stroke="${beard ? '#f6e3d3' : '#2b2328'}" stroke-width="2.4" stroke-linecap="round">${mouths[mood]}</g>
    <g fill="none" stroke="#2b2328" stroke-width="2.4" stroke-linecap="round">${brows}</g>
    ${extras[l.extra]?.(l) ?? ''}</g></g></svg>`;
}

/* Tall belongings reach above the drawing. who: the person at the desk, or nobody */
export const desk = (
  who?: Person,
) => `<svg viewBox="0 0 100 40" overflow="visible" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
  <path d="M6 14h88v7H6z" fill="#e0a45c"/><path d="M6 21h88v4H6z" fill="#b67a38"/>
  <path d="M10 25h22v15H10zM84 25h6v15h-6z" fill="#c98b47"/><path d="M12 31h18v1.500H12z" fill="#8f5c27"/>
  ${belongings(who)}</svg>`;

/* Everything stands on the lower edge of its picture, so that it meets its shadow on the floor.
   The printer needs its base for that, because the sheet is not always there. */
export const objects: Record<ObjectKind, string> = {
  meeting: `<svg viewBox="0 -6 160 80" overflow="visible" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><path d="M4 6h152v68H4z" fill="#7a4a22"/><path d="M8 10h144v60H8z" fill="#cfe9ea"/><path d="M14 10h22L20 70H8V34z" fill="#fff8"/><path d="M52 16h56v24H52z" fill="#fff"/><path d="M57 34l12-8 10 4 22-11" fill="none" stroke="#e8462f" stroke-width="3"/><g fill="#39424e"><rect x="38" y="44" width="16" height="22" rx="5"/><rect x="72" y="44" width="16" height="22" rx="5"/><rect x="106" y="44" width="16" height="22" rx="5"/></g><path d="M28 52h104v8H28z" fill="#e0a45c"/><path d="M28 60h104v4H28z" fill="#b67a38"/><path d="M128 10h24v60h-24z" fill="#9b6230"/><circle cx="133" cy="42" r="2.500" fill="#ffd45c"/></svg>`,
  printer: `<svg viewBox="0 -11 80 80" overflow="visible" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><path d="M15 57h50v12H15z" fill="#8d97a3"/><path d="M24 8h32v24H24z" fill="#fff"/><path d="M29 15h22v2H29zM29 21h16v2H29z" fill="#9aa3ad"/><rect x="10" y="28" width="60" height="32" rx="5" fill="#dfe3e6"/><path d="M50 28h15a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H50z" fill="#bcc4ca"/><path d="M20 48h40v5H20z" fill="#39424e"/><g class="sheet"><path d="M24 51h32l4 18H20z" fill="#fff"/><path d="M28 58h22v2H28z" fill="#9aa3ad"/></g><circle class="lamp" cx="60" cy="37" r="3.5" fill="#e8462f"/><path d="M16 35h14v5H16z" fill="#8bd0c0"/></svg>`,
  coffee: `<svg viewBox="0 -9 80 80" overflow="visible" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><path d="M16 12h48v12H16z" fill="#b9322a"/><path d="M16 24h16v40H16z" fill="#d8483b"/><path d="M12 62h56v9H12z" fill="#8f231d"/><path d="M42 24h14v7H42z" fill="#39424e"/><path d="M38 40h24v18a5 5 0 0 1-5 5H43a5 5 0 0 1-5-5z" fill="#d6eef0"/><path d="M38 47h24v11a5 5 0 0 1-5 5H43a5 5 0 0 1-5-5z" fill="#5b3420"/><path d="M62 44h5v10h-5" fill="none" stroke="#39424e" stroke-width="3"/><circle cx="24" cy="33" r="3" fill="#ffd45c"/><g class="steam" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round">${[44, 50, 56].map((x) => `<path opacity="0" d="M${x} 37q-4-5 0-10t0-10"/>`).join('')}</g></svg>`,
  palm: `<svg viewBox="0 -4 80 80" overflow="visible" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><path d="M38 28h5l2 30h-9z" fill="#8f5c27"/><g fill="#3f9a4d"><path d="M40 30C30 12 16 12 8 24c12-4 22-2 32 6z"/><path d="M40 30C32 24 14 28 12 46c8-12 18-14 28-16z"/></g><g fill="#2c7a3d"><path d="M40 30C50 12 64 12 72 24c-12-4-22-2-32 6z"/><path d="M40 30c8-6 26-2 28 16-8-12-18-14-28-16z"/></g><path d="M40 30C34 18 36 8 42 3c4 8 4 18-2 27z" fill="#58b565"/><path d="M24 54h32l-5 22H29z" fill="#e2703a"/><path d="M43 54h13l-5 22h-8z" fill="#bd5525"/><path d="M22 52h36v6H22z" fill="#f08a52"/></svg>`,
  boss: `<svg viewBox="0 -6 80 80" overflow="visible" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><path d="M8 6h64v68H8z" fill="#7a4a22"/><path d="M12 10h56v64H12z" fill="#9b6230"/><path d="M18 16h44v26H18z" fill="#cfe9ea"/><path d="M29 42c0-9 22-9 22 0z" fill="#2b2d42"/><path d="M34 25c0-9 12-9 12 0v5c0 7-12 7-12 0z" fill="#efbd98"/><path d="M33 25l6 2M47 25l-6 2" stroke="#2b2328" stroke-width="1.8"/><path d="M37 33q3-2 6 0" fill="none" stroke="#2b2328" stroke-width="1.5"/><path d="M28 48h24v7H28z" fill="#ffd45c"/><circle cx="60" cy="58" r="3" fill="#ffd45c"/></svg>`,
};

/* The lever is pressed down in src/motion.ts. */
export const punch = `<svg viewBox="0 0 80 50" aria-hidden="true"><path d="M8 38h64v9H8z" fill="#2b2d42"/><path d="M18 24h10v16H18zM52 24h10v16H52z" fill="#8d97a3"/><path class="lever" d="M10 14h60a5 5 0 0 1 5 5v7H5v-7a5 5 0 0 1 5-5z" fill="#d8483b"/></svg>`;
