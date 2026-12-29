/* What lies on, under and around a desk, as SVG text for the drawing `desk` in art.ts. The table top
   is at y = 14 and the floor at y = 40. The head behind it takes x = 33 to 67, so anything tall
   stands left or right of that.
   The things belong to a person and never to a desk. Like the jokes, they must not look like a clue:
   nothing from OBJECTS, no window, and nothing that depends on a wish or on the right desk. */

import type { Person } from './rules.ts';

/* The screen everyone gets. content: what is on it, in x = 72 to 88 and y = 4 to 11 */
const screen = (content = '') =>
  `<path d="M78 13h4v2h-4z" fill="#39424e"/><path d="M70 2h20v11H70z" fill="#39424e"/><path d="M72 4h16v7H72z" fill="#a9dbe0"/>${content}`;

const mug = (x: number, color: string) =>
  `<path d="M${x} 7h8v7h-8z" fill="${color}"/><path d="M${x + 8} 8.500h3v3.500h-3" fill="none" stroke="${color}" stroke-width="1.5"/>`;

const nobody = mug(12, '#fff') + screen();

const things: Record<Person, string> = {
  /* Paper balls, gummy bears, a tin can telephone, half a roll, sticky notes and wet sneakers */
  kevin: `
    <path d="M8 27h24v5H8z" fill="#e0a45c"/><path d="M13 27c0-5 5-6 6-2l3-3 4 5z" fill="#e56f8c"/><path d="M22 26l4 9 4-1-3-8z" fill="#f3efe6"/>
    <path d="M36 37h36v2H36z" fill="#d8483b"/><path d="M70 38l-5-17M61 21h7" fill="none" stroke="#39424e" stroke-width="2" stroke-linecap="round"/><g fill="#2b2328"><circle cx="40" cy="38" r="3"/><circle cx="70" cy="38" r="3"/></g>
    <circle cx="50" cy="34" r="3.500" fill="#d4e34a"/>
    <g transform="rotate(9 80 14)">${screen('<path d="M72 4h16v7H72z" fill="#5b8def"/><path d="M75 6h4v3h-4zM82 5h4v4h-4z" fill="#ffd45c"/>')}<path d="M67 6h6v6h-6z" fill="#ffe08a"/><path d="M86 9h6v6h-6z" fill="#f59ab0"/></g>
    <path d="M71-9c3 2 5 2 7-1l9 6c3 1 4 2 4 5H71z" fill="#e8462f"/><path d="M70 0h21v3H70z" fill="#fff"/><path d="M79-8l3-3M82-6l3-3" stroke="#fff" stroke-width="1.500"/>
    <path d="M5 14c-3-5 1-9 5-8 1-5 8-5 9-1 5-1 8 4 5 9z" fill="#fff"/><path d="M8-1c1-5 9-6 10 0 2 4-2 6-5 5-4 1-6-2-5-5z" fill="#fff"/><path d="M12 14l3-6 5 2M7 11l4-2M11 0l3 2 2-4" fill="none" stroke="#b9c0c6" stroke-width="1.300"/>
    <path d="M1-10l21 4-10 5-2 5-2-6z" fill="#fff"/><path d="M8-5l14-1-10 5-2 5z" fill="#c9d3d9"/>
    <path d="M31 6h12v8H31z" fill="#7bbf4a"/><path d="M31 6l2-2 2 2 2-2 2 2 2-2 2 2z" fill="#5a9a30"/><g><circle cx="35" cy="10" r="1.700" fill="#e8462f"/><circle cx="39.500" cy="11" r="1.700" fill="#ffd45c"/></g><circle cx="46" cy="12.500" r="1.500" fill="#e8462f"/><circle cx="49" cy="13" r="1.500" fill="#f08a52"/>
    <path d="M52 14c-1-8 14-8 13 0z" fill="#c98b47"/><path d="M52 12h13v2H52z" fill="#fbe6bf"/><path d="M54 11h10v1.500H54z" fill="#f59ab0"/>
    <path d="M94 7h6v7h-6z" fill="#9aa3ad"/><path d="M94 9h6v3h-6z" fill="#e8462f"/><path d="M97 14c3 8-6 10-3 18" fill="none" stroke="#f3efe6" stroke-width="1"/>`,

  /* Files, a calculator with a long strip of paper and sharp pencils */
  gisela: `
    <path d="M2-12h8v26H2z" fill="#8d5aa3"/><path d="M10-12h8v26h-8z" fill="#3f7f93"/><path d="M18-12h8v26h-8z" fill="#b9322a"/><path d="M8-12h2v26H8zM16-12h2v26h-2zM24-12h2v26h-2z" fill="#0003"/><path d="M4-8h3v9H4zM12-8h3v9h-3zM20-8h3v9h-3z" fill="#fff"/><g fill="#2b2328"><circle cx="5.500" cy="8" r="1.500"/><circle cx="13.500" cy="8" r="1.500"/><circle cx="21.500" cy="8" r="1.500"/></g>
    <path d="M37 14l3-9h15l3 9z" fill="#39424e"/><path d="M41 6h13l.5 2.500h-14z" fill="#b9dca0"/><path d="M41 10h3v2h-3zM46 10h3v2h-3zM51 10h3v2h-3z" fill="#fff"/>
    <path d="M59 12h5v18c0 4 5 4 5 0" fill="none" stroke="#fff" stroke-width="4"/><path d="M62.500 17h3M62.500 20h3M62.500 23h3M62.500 26h3" stroke="#9aa3ad"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#fff"/><path d="M73 5.500h6M73 7.500h6M73 9.500h6M82 5.500h5M82 7.500h5" stroke="#9aa3ad"/><path d="M82 9.500h5" stroke="#e8462f"/>')}
    <path d="M94 0v7M97-2v9" stroke="#ffb52e" stroke-width="2"/><path d="M93 0l1-3 1 3zM96-2l1-3 1 3z" fill="#2b2328"/><path d="M92 5h7v9h-7z" fill="#e8dcc4"/>
    <path d="M42 28h26v12H42z" fill="#c9b18a"/><path d="M40 26h30v5H40z" fill="#e0cba6"/><path d="M50 33h10v4H50z" fill="#fff"/>`,

  /* Two screens, a router and a tangle of cables */
  yusuf: `
    <path d="M24 14c-8 6 6 9 0 14s-12 2-10 8M30 14c4 8-10 8-6 16s14 2 18 8M20 14c0 9 14 6 12 13s-14 4-16 10" fill="none" stroke="#2b2328" stroke-width="1.600"/><path d="M27 14c-2 8 10 8 6 14s-8 6-4 10" fill="none" stroke="#e8462f" stroke-width="1.600"/><path d="M22 14c4 8-8 10-4 16s12 0 16 8" fill="none" stroke="#5b8def" stroke-width="1.600"/>
    <path d="M12 11h4v4h-4z" fill="#39424e"/><path d="M1-5h26v17H1z" fill="#39424e"/><path d="M3-3h22V10H3z" fill="#10221c"/><path d="M5 0h9M5 3h14M5 6h6M13 6h3" stroke="#5fe08a" stroke-width="1.500"/>
    <path d="M82 11h4v4h-4z" fill="#39424e"/><path d="M71-5h26v17H71z" fill="#39424e"/><path d="M73-3h22V10H73z" fill="#2456c8"/><path d="M76 0v3M80 0v3" stroke="#fff" stroke-width="1.600"/><path d="M76 8q2-3 5-2M85 1h7M85 4h5" fill="none" stroke="#fff" stroke-width="1.300"/>
    <path d="M40 8V-1M58 8V-1" stroke="#2b2328" stroke-width="2" stroke-linecap="round"/><path d="M36 7h26v7H36z" fill="#eef1f3"/><path d="M36 11h26v3H36z" fill="#bcc4ca"/><g><circle cx="41" cy="9.500" r="1.200" fill="#3fbf5f"/><circle cx="45" cy="9.500" r="1.200" fill="#3fbf5f"/><circle cx="49" cy="9.500" r="1.200" fill="#e8462f"/></g>
    <path d="M52 25h20v15H52z" fill="#39424e"/><path d="M54 28h12v2H54zM54 32h12v2H54z" fill="#6d7986"/><circle cx="69" cy="29" r="1.300" fill="#3fbf5f"/>`,

  /* Telephone, bell, visitor badges and fresh tulips */
  ingrid: `
    <path d="M10 2C10-6 7-8 6-12M13 2c0-8 0-12 1-16M16 2c0-7 3-10 6-13" fill="none" stroke="#3f9a4d" stroke-width="1.800"/><path d="M10 1C6-1 4-4 4-7c4 1 6 4 6 8zM16 1c4-1 7-3 8-7-5 0-7 3-8 7z" fill="#58b565"/>
    <path d="M2-18l2 2 2-3 2 3 2-2c1 5-1 7-4 7s-5-2-4-7z" fill="#e56f8c"/><path d="M10-21l2 2 2-3 2 3 2-2c1 5-1 7-4 7s-5-2-4-7z" fill="#ffd45c"/><path d="M19-18l2 2 2-3 2 3 2-2c1 5-1 7-4 7s-5-2-4-7z" fill="#e8462f"/>
    <path d="M7 0h12l-2 14H9z" fill="#a9dbe0"/><path d="M8 5h10l-1 9H9z" fill="#6bb7c4"/>
    <path d="M33 14l3-7h15l3 7z" fill="#b9322a"/><path d="M31 7c0-6 25-6 25 0h-6c0-2-13-2-13 0z" fill="#d8483b"/><circle cx="43.500" cy="10" r="2.800" fill="#fff"/>
    <path d="M59 13c0-7 10-7 10 0z" fill="#ffd45c"/><path d="M58 12.500h12V14H58z" fill="#7a4a22"/><circle cx="64" cy="6.500" r="1.200" fill="#c98a10"/>
    ${screen('<path d="M76 6.500h2v2h-2zM82 6.500h2v2h-2z" fill="#2b2328"/><path d="M77 9.500h6" stroke="#2b2328"/>')}
    <path d="M93-9l4 9 4-9" fill="none" stroke="#ffd45c" stroke-width="1.600"/><path d="M92 0h10v14H92z" fill="#fff"/><path d="M92 0h10v4H92z" fill="#d8483b"/><circle cx="97" cy="7.500" r="2" fill="#39424e"/><path d="M94 11.500h6" stroke="#39424e" stroke-width="1.300"/>`,

  /* A trophy, business cards, golf, a rising curve and a briefcase */
  bjoern: `
    <path d="M6-13h16c0 12-3 16-6 17v5h-4V4c-3-1-6-5-6-17z" fill="#ffc53a"/><path d="M16-13h6c0 12-3 16-6 17z" fill="#dd9a14"/><path d="M6-10H2c0 7 3 9 6 9M22-10h4c0 7-3 9-6 9" fill="none" stroke="#ffc53a" stroke-width="2"/><path d="M7 8h14v6H7z" fill="#5b3420"/><path d="M10 10h8v2h-8z" fill="#ffd45c"/><path d="M14-10l1.200 2.500 2.800.3-2 2 .5 2.700-2.500-1.300-2.500 1.300.5-2.700-2-2 2.800-.3z" fill="#fff"/>
    <path d="M37 9h14v5H37z" fill="#fff"/><path d="M39 11h6v1h-6z" fill="#2f6fae"/><path d="M35 12h18v2H35z" fill="#39424e"/>
    <path d="M56 14V3" stroke="#39424e" stroke-width="1.500"/><path d="M56 2l8 2.500-8 2.500z" fill="#e8462f"/><circle cx="62" cy="12.500" r="1.700" fill="#fff"/>
    <path d="M82 11h4v4h-4z" fill="#39424e"/><path d="M70-6h27v18H70z" fill="#39424e"/><path d="M72-4h23v14H72z" fill="#fff"/><path d="M75 7l5-3 4 2 8-8" fill="none" stroke="#3f9a4d" stroke-width="2"/><path d="M87-3h6v6z" fill="#3f9a4d"/>
    <path d="M53 28v-3h10v3" fill="none" stroke="#5b2d14" stroke-width="2"/><path d="M44 28h28v12H44z" fill="#8a4a22"/><path d="M44 28h28v5H44z" fill="#a65d2e"/><path d="M56 31h4v4h-4z" fill="#ffd45c"/>`,

  /* A fan of colour swatches, brushes, paint and a drawing tablet */
  aylin: `
    <g><path d="M11 14L-3-4l6-4z" fill="#e8462f"/><path d="M11 14L3-8l7-2z" fill="#f0a22e"/><path d="M11 14l-1-24h7z" fill="#ffd45c"/><path d="M11 14l6-24 6 2z" fill="#58b565"/><path d="M11 14L23-8l5 4z" fill="#3f8fd0"/><path d="M11 14L28-4l3 6z" fill="#8d5aa3"/></g><circle cx="11" cy="12" r="2" fill="#fff"/>
    <path d="M35 14l2-5h24l3 5z" fill="#39424e"/><path d="M38.500 10h21l1.500 3H37z" fill="#fff"/><path d="M42 12q4-3 7-1t7-1" fill="none" stroke="#e56f8c" stroke-width="1.300"/><path d="M57 11l7-9" stroke="#2b2328" stroke-width="1.600" stroke-linecap="round"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#fff"/><circle cx="77" cy="7.500" r="2.800" fill="#e8462f"/><circle cx="80.500" cy="7.500" r="2.800" fill="#ffd45ccc"/><circle cx="84" cy="7.500" r="2.800" fill="#3f8fd0cc"/>')}
    <path d="M93 5l-2-13M96 5v-16M98 5l3-11" stroke="#c98b47" stroke-width="1.600"/><path d="M89-8l2-5 2 5zM98-6l4-4v5z" fill="#e56f8c"/><path d="M94-11l2-5 2 5z" fill="#3f8fd0"/><path d="M91 4h9l-1 10h-7z" fill="#fff"/><path d="M91.500 7l8-1v2l-7.500 1z" fill="#f0a22e"/>
    <path d="M42 30h12v10H42z" fill="#e56f8c"/><path d="M42 30h12v3H42z" fill="#fff"/><path d="M45 33v4M50 33v2.500" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M57 32h11v8H57z" fill="#3f8fd0"/><path d="M57 32h11v3H57z" fill="#fff"/>`,

  /* Bargains: boxes, toilet paper, the piggy bank and a price tag on everything */
  dieter: `
    <path d="M1 0h26v14H1z" fill="#c9995c"/><path d="M12 0h5v14h-5z" fill="#e8cc9a"/><path d="M5-12h19V0H5z" fill="#d9ac70"/><path d="M12-12h5V0h-5z" fill="#f0dab0"/><path d="M22-12h2V0h-2zM24 0h3v14h-3z" fill="#0002"/>
    <circle cx="8" cy="3" r="6" fill="#e8462f"/><path d="M5.500 5.500l5-5" stroke="#fff" stroke-width="1.500"/><circle cx="6" cy="1.200" r="1.300" fill="#fff"/><circle cx="10" cy="4.900" r="1.300" fill="#fff"/>
    <path d="M37 6l1-4 4 2zM39 11h4v3h-4zM49 11h4v3h-4z" fill="#d9708a"/><ellipse cx="46" cy="8" rx="9" ry="5.500" fill="#f08fa6"/><path d="M34 7h4v4h-4z" fill="#d9708a"/><circle cx="41" cy="7" r="1" fill="#2b2328"/><path d="M45 3.500h5" stroke="#2b2328" stroke-width="1.300"/><circle cx="48" cy="-.5" r="2.200" fill="#ffc53a"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#ffd45c"/><path d="M75 7.500h10" stroke="#e8462f" stroke-width="3"/>')}
    <g fill="#fff" stroke="#b9c3c9" stroke-width=".800"><circle cx="96.5" cy="9.3" r="4.700"/><circle cx="96.5" cy="0.2" r="4.700"/><circle cx="43" cy="35.3" r="4.700"/><circle cx="52.5" cy="35.3" r="4.700"/><circle cx="62" cy="35.3" r="4.700"/><circle cx="47.7" cy="27.2" r="4.700"/><circle cx="57.3" cy="27.2" r="4.700"/></g><g fill="#a8794a"><circle cx="96.5" cy="9.3" r="1.600"/><circle cx="96.5" cy="0.2" r="1.600"/><circle cx="43" cy="35.3" r="1.600"/><circle cx="52.5" cy="35.3" r="1.600"/><circle cx="62" cy="35.3" r="1.600"/><circle cx="47.7" cy="27.2" r="1.600"/><circle cx="57.3" cy="27.2" r="1.600"/></g>`,

  /* A singing bowl, a candle, tissues for difficult talks and the picture of the eagle */
  chantal: `
    <path d="M0-14h29v26H0z" fill="#7a4a22"/><path d="M2-12h25V7H2z" fill="#8fd0e6"/><path d="M2 7l7-7 6 5 5-4 7 6z" fill="#4e8a7d"/><path d="M14.500-3C10-9 6-9 3-7c3 1 4 5 9 7l2.500 3L17 0c5-2 6-6 9-7-3-2-7-2-11.500 4z" fill="#5b3420"/><path d="M12.500-4c0-4 4-4 4 0l-2 4z" fill="#fff"/><path d="M14-2l1 2 1-2z" fill="#ffc53a"/><path d="M7 9.500h15" stroke="#ffd45c" stroke-width="2"/><path d="M8 12h4l-1 2H7zM18 12h4l1 2h-4z" fill="#5b3420"/>
    <path d="M36 6h14c0 5-2 8-4 8h-6c-2 0-4-3-4-8z" fill="#dd9a14"/><path d="M35 5h16v2.500H35z" fill="#ffc53a"/><path d="M50 5l7-6" stroke="#7a4a22" stroke-width="2" stroke-linecap="round"/>
    <path d="M60 8h6v6h-6z" fill="#f59ab0"/><path d="M63 1c3 3 2 6 0 6s-3-3 0-6z" fill="#ffc53a"/>
    ${screen('<path d="M80 10.500c-9-6-2-8 0-4.500 2-3.500 9-1.500 0 4.500z" fill="#e56f8c"/>')}
    <path d="M91 6h11v8H91z" fill="#6cb0c8"/><path d="M94 6c-2-4 2-4 1-8 3 1 3 3 5 2-1 3 1 4-1 6z" fill="#fff"/>
    <path d="M42 32c4-3 24-3 28 0 2 3 2 5 0 8H42c-2-3-2-5 0-8z" fill="#8d5aa3"/><path d="M44 35h24" stroke="#b98acb" stroke-width="1.500"/>`,

  /* A ring light with his phone, a megaphone and very many sticky notes */
  timo: `
    <path d="M14 13V-2" stroke="#2b2328" stroke-width="2"/><path d="M7 14l7-5 7 5" fill="none" stroke="#2b2328" stroke-width="2"/><circle cx="14" cy="-9" r="10" fill="none" stroke="#fff6cf" stroke-width="4"/><circle cx="14" cy="-9" r="12.300" fill="none" stroke="#39424e" stroke-width="1"/><path d="M10.500-15h7V-3h-7z" fill="#2b2328"/><path d="M11.500-13.500h5v9h-5z" fill="#e56f8c"/><path d="M14-7.500c-4-3-1-4 0-2 1-2 4-1 0 2z" fill="#fff"/>
    <path d="M41 9h4l2 5h-4z" fill="#2b2328"/><path d="M37 4l16-6v16l-16-5z" fill="#e8462f"/><path d="M37 7l16 2v5l-16-5z" fill="#b9322a"/><path d="M52-3h3v18h-3z" fill="#39424e"/><path d="M33 4h4v5h-4z" fill="#39424e"/>
    <path d="M60 4h6v10h-6z" fill="#3fbf9f"/><path d="M60 7h6l-6 4z" fill="#fff"/><path d="M60.500 3h5v1.500h-5z" fill="#bcc4ca"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#8d5aa3"/><path d="M78 5l5 2.500-5 2.500z" fill="#fff"/>')}
    <path d="M68 0h6v6h-6z" fill="#ffe08a"/><path d="M87-1h6v6h-6z" fill="#9fe0b0"/><path d="M88 7h6v6h-6z" fill="#f59ab0"/>
    <path d="M10 17h7v7h-7zM55 18h7v7h-7z" fill="#ffe08a"/><path d="M20 18h7v7h-7zM75 17h7v7h-7z" fill="#f59ab0"/><path d="M33 17h7v7h-7z" fill="#9fe0b0"/><path d="M44 18h7v7h-7zM65 17h7v7h-7z" fill="#8fd0e6"/><path d="M12 19.500h3M12 21.500h2M22 20.500h3M35 19.500h3M35 21.500h2M46 20.500h3M57 20.500h3M57 22.500h2M67 19.500h3M77 19.500h3" stroke="#2b232888"/>`,

  /* A tomato plant, measured every day, and charts */
  svetlana: `
    <path d="M12 6C11-4 13-12 12-20" fill="none" stroke="#3f9a4d" stroke-width="2"/><g fill="#58b565"><path d="M12-18c-3-6-8-5-10-2 3 3 7 4 10 2zM12-9c-4-5-9-3-11 1 4 2 8 3 11-1zM12 1C8-3 4-2 2 2c3 2 7 2 10-1z"/></g><g fill="#3f9a4d"><path d="M12-15c3-6 8-4 10-1-3 3-7 4-10 1zM12-5c4-5 8-3 10 1-4 2-7 2-10-1z"/></g>
    <g fill="#e8462f"><circle cx="6" cy="-4" r="3.500"/><circle cx="17.500" cy="-10" r="3.500"/><circle cx="17.500" cy="2" r="3.500"/></g><g fill="#ffffffa0"><circle cx="5" cy="-5" r="1"/><circle cx="16.500" cy="-11" r="1"/><circle cx="16.500" cy="1" r="1"/></g>
    <path d="M4 5h16l-2 9H6z" fill="#dfe3e6"/><path d="M3 4h18v3H3z" fill="#fff"/>
    <path d="M25-20h5v34h-5z" fill="#ffd45c"/><path d="M25-17h3M25-13h2M25-9h3M25-5h2M25-1h3M25 3h2M25 7h3M25 11h2" stroke="#2b2328"/>
    <path d="M38 11h21v3H38z" fill="#fff"/><path d="M38 8h21v3H38z" fill="#a9dbe0"/><path d="M38 5h21v3H38z" fill="#fff"/><path d="M38 7.500h21M38 10.500h21" stroke="#0003"/>
    <path d="M82 11h4v4h-4z" fill="#39424e"/><path d="M70-6h27v18H70z" fill="#39424e"/><path d="M72-4h23v14H72z" fill="#fff"/><path d="M74 5h3v4h-3zM84 1h3v8h-3z" fill="#26736b"/><path d="M79 3h3v6h-3zM89-2h3V9h-3z" fill="#f0a22e"/>`,

  /* The toolbox, a spirit level, his flask and a bucket for the leak nobody should know about */
  horst: `
    <path d="M8 0v-6h12v6" fill="none" stroke="#39424e" stroke-width="2.500"/><path d="M4-1l-3-9M3-10h-5" stroke="#9aa3ad" stroke-width="2.500"/><path d="M23 0l3-9" stroke="#ffb52e" stroke-width="3.500" stroke-linecap="round"/><path d="M0 0h28v14H0z" fill="#d8483b"/><path d="M0 0h28v5H0z" fill="#b9322a"/><path d="M11 3h6v5h-6z" fill="#ffd45c"/>
    <path d="M34 10h30v4H34z" fill="#ffc53a"/><path d="M45 10.500h8v3h-8z" fill="#c8f08a"/><circle cx="49.500" cy="12" r="1.200" fill="#fff"/><path d="M36 11h3v2h-3zM59 11h3v2h-3z" fill="#c98a10"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#cfd6da"/><path d="M75 9l4-4M80 9l4-4" stroke="#fff"/>')}<path d="M67 3l5-4 2 3-5 4zM86 0l6 4-2 3-6-4z" fill="#ffd45c"/>
    <path d="M93-4h7v18h-7z" fill="#e0762e"/><path d="M93-9h7v6h-7z" fill="#cfd6da"/><path d="M98-4h2v18h-2z" fill="#0003"/><path d="M93 2h7v2h-7z" fill="#cfd6da"/>
    <path d="M46 28c0-8 20-8 20 0" fill="none" stroke="#9aa3ad" stroke-width="1.500"/><path d="M44 28h24l-3 12H47z" fill="#4f8fc4"/><path d="M44 27h24v3H44z" fill="#7fb4de"/><path d="M75 26c3 4 2 6 0 6s-3-2 0-6z" fill="#7fc4ec"/>`,

  /* Rubber ducks that listen to her bugs, headphones, a loud keyboard and dark mode */
  mei: `
    <g><path d="M3 5c0-3 4-1 7 0h7c3 0 5-2 6-3 1 7-1 12-6 12H9c-4 0-6-4-6-9z" fill="#ffd02e"/><circle cx="9" cy="-1" r="6.500" fill="#ffd02e"/><path d="M4-1l-6 2 5 3z" fill="#f08a52"/><circle cx="7.500" cy="-2.500" r="1.300" fill="#2b2328"/><path d="M12 7c3 3 6 2 8-1" fill="none" stroke="#dd9a14" stroke-width="1.600"/></g>
    <path d="M34 9h30l2 5H32z" fill="#2b2d42"/><path d="M36 10.500h26M35 12.500h28" stroke="#8fd0e6" stroke-width="1.300" stroke-dasharray="2 1"/><path d="M58 10.500h3" stroke="#e56f8c" stroke-width="1.300"/>
    <path d="M82 11h4v4h-4z" fill="#39424e"/><path d="M70-6h27v18H70z" fill="#39424e"/><path d="M72-4h23v14H72z" fill="#1b1e2e"/><path d="M74-1h6M77 2h9M77 5h5" stroke="#8fd0e6" stroke-width="1.500"/><path d="M82-1h7M84 5h6" stroke="#e56f8c" stroke-width="1.500"/><path d="M74 8h3" stroke="#ffd45c" stroke-width="1.500"/>
    <path d="M77-8c0-3 3-2 5-2h2c1 0 2-1 2-2 1 4-1 6-3 6h-4c-1 0-2-1-2-2z" fill="#ffd02e"/><circle cx="78.500" cy="-10.500" r="2.300" fill="#ffd02e"/><path d="M76.500-10.500l-2 1 2 .800z" fill="#f08a52"/>
    <path d="M14 25v3" stroke="#2b2328" stroke-width="1.500"/><path d="M9 37v-3c0-8 11-8 11 0v3" fill="none" stroke="#e56f8c" stroke-width="2.200"/><path d="M7 33h4v6H7zM18 33h4v6h-4z" fill="#2b2328"/>`,

  /* A pot of soup with a ladle, a pile of plates, salt and pepper and a crate of vegetables */
  renate: `
    <path d="M20-4l5-15" stroke="#9aa3ad" stroke-width="2.500" stroke-linecap="round"/><path d="M24-19c0-4 6-4 5 0" fill="none" stroke="#9aa3ad" stroke-width="2"/>
    <path d="M-1-1h5v4h-5zM26-1h5v4h-5z" fill="#39424e"/><path d="M2-4h26v15c0 2-1 3-3 3H5c-2 0-3-1-3-3z" fill="#d8483b"/><path d="M20-4h8v15c0 2-1 3-3 3h-5z" fill="#b9322a"/><path d="M1-6h28v4H1z" fill="#f08a52"/><g><circle cx="7" cy="-5.500" r="1.800" fill="#58b565"/><circle cx="13" cy="-6" r="1.800" fill="#ffd45c"/></g>
    <path d="M8-10q-3-3 0-6t0-6M14-10q-3-3 0-6t0-6" fill="none" stroke="#cfd6da" stroke-width="1.800" stroke-linecap="round"/>
    <path d="M36 11.500h22L55 14H39zM36 8.500h22l-2 2.500H38zM36 5.500h22l-2 2.500H38z" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#2c5a45"/><path d="M75 5v5M77 5v5M75 7h2M84 5v5" stroke="#fff" stroke-width="1.200"/><circle cx="80.500" cy="7.500" r="1.800" fill="#fff"/>')}
    <path d="M62 8h4v6h-4z" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/><path d="M62 6h4v2.500h-4z" fill="#39424e"/><path d="M93 5h6v9h-6z" fill="#7a4a22"/><path d="M93 2h6v3.500h-6z" fill="#cfd6da"/>
    <path d="M44 30l3-7 4 7zM51 30l2-8 4 8z" fill="#f08a52"/><path d="M46 24l-2-4M47 24v-5M53 23l-1-4M54 23l2-4" stroke="#3f9a4d" stroke-width="1.600" stroke-linecap="round"/><circle cx="63" cy="27" r="5" fill="#58b565"/><path d="M41 29h29v11H41z" fill="#c9995c"/><path d="M41 32.500h29M41 36.500h29" stroke="#8f5c27" stroke-width="1.300"/>`,

  /* The countdown, a drink with a paper umbrella, holiday on the screen, a beach ball and flip-flops */
  juergen: `
    <path d="M5 14l3-6h14l3 6z" fill="#39424e"/><path d="M-1-15h33V9H-1z" fill="#39424e"/><path d="M1-13h9V7H1zM11-13h9V7h-9zM21-13h9V7h-9z" fill="#fff"/><path d="M3-9.500h5v6H3v6.500h5.500M13.500-8l2.500-2V3.500M23-9.500h5v6h-5v6.500h5.500" fill="none" stroke="#e8462f" stroke-width="2"/>
    <path d="M42 3h12l-2 11h-8z" fill="#ffc53a"/><path d="M42 3h12l-.700 3.500H42.700z" fill="#fff"/><path d="M50 8l5-13" stroke="#7a4a22" stroke-width="1.300"/><path d="M47-4c3-6 13-4 14 2z" fill="#e56f8c"/><circle cx="42" cy="4" r="3" fill="#f08a52"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#8fd0e6"/><path d="M72 8h16v3H72z" fill="#2f6fae"/><circle cx="83" cy="7" r="2" fill="#ffd45c"/>')}
    <path d="M92 4h7v10h-7z" fill="#f08a52"/><path d="M93 1h5v3h-5z" fill="#fff"/><circle cx="95.500" cy="9" r="2" fill="#ffd45c"/>
    <circle cx="47" cy="31.500" r="8.500" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/><path d="M47 23c-6 3-6 14 0 17-11 0-11-17 0-17z" fill="#e8462f"/><path d="M47 23c6 3 6 14 0 17 11 0 11-17 0-17z" fill="#3f8fd0"/>
    <path d="M60 37h10c3 0 3 3 0 3H60c-2 0-2-3 0-3zM74 37h7c3 0 3 3 0 3h-7c-2 0-2-3 0-3z" fill="#ffc53a"/><path d="M63 37q3-6 6 0M76 37q2-6 5 0" fill="none" stroke="#e8462f" stroke-width="1.500"/>`,

  /* Blacked-out letters, a padlock, a shredder and what is left of the rest */
  priya: `
    <path d="M-1-15h22v29H-1z" fill="#c98b47"/><path d="M1-12h18v25H1z" fill="#fff"/><path d="M6-17h8v5H6z" fill="#9aa3ad"/><path d="M3-8h9M15-8h2M3-3.500h3M9-3.500h8M3 1h14M3 5.500h6M12 5.500h5M3 10h9" stroke="#2b2328" stroke-width="2.800"/>
    <path d="M23 6l8-1 1 9h-8z" fill="#2b2328"/><path d="M25 5l4-.500.500 3-4 .500z" fill="#fff"/>
    <path d="M35 11h22v3H35z" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/><path d="M36 8h21v3H36z" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/><path d="M38 9.500h6M47 9.500h8M40 12.500h9" stroke="#2b2328" stroke-width="1.500"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#39424e"/><path d="M74 6h12M74 9h7" stroke="#fff" stroke-width="1.300" stroke-dasharray="1.300 1.300"/>')}
    <path d="M93 4V0c0-6 8-6 8 0v4" fill="none" stroke="#9aa3ad" stroke-width="2.200"/><path d="M90 3h14v11H90z" fill="#ffc53a"/><circle cx="97" cy="7.500" r="1.800" fill="#2b2328"/><path d="M97 8v3.500" stroke="#2b2328" stroke-width="1.600"/>
    <path d="M42 21h25v5H42z" fill="#39424e"/><path d="M46 23h13" stroke="#6d7986" stroke-width="1.500"/><circle cx="63.500" cy="23.500" r="1.300" fill="#3fbf5f"/><path d="M43 26h23l-2 14H45z" fill="#6cb0c8"/><path d="M47 28v9M50 30v8M53 27v11M56 30v8M59 28v10M62 29v8" stroke="#fff" stroke-width="1.700"/><path d="M70 40q2-5 4-1t4-2M36 40q-1-4-4-2" fill="none" stroke="#fff" stroke-width="1.600"/>`,

  /* The flip chart, a laptop, hot air on the screen and a trolley case that was never unpacked */
  torben: `
    <path d="M5 8L1 14M24 8l4 6" stroke="#39424e" stroke-width="2"/><path d="M-1-19h31v29H-1z" fill="#fff" stroke="#9aa3ad" stroke-width="1"/><path d="M-2-21h33v4H-2z" fill="#39424e"/><path d="M4-13V5h21" fill="none" stroke="#2b2328" stroke-width="1.500"/><circle cx="10" cy="0" r="2.500" fill="#3f8fd0"/><circle cx="16" cy="-5" r="3.200" fill="#f0a22e"/><path d="M19-8l6-5" stroke="#e8462f" stroke-width="2.200"/><path d="M27-15l-1 6-5-5z" fill="#e8462f"/>
    <path d="M38 3h20v10H38z" fill="#9aa3ad"/><path d="M34 12h28v2H34z" fill="#6d7986"/><circle cx="48" cy="8" r="1.800" fill="#fff"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#fff"/><path d="M73 5h5v2h-5zM82 5h5v2h-5zM77.500 8.500h5v2h-5z" fill="#3f8fd0"/><path d="M78 6h4M80 6v2.500" stroke="#2b2328" stroke-width=".800"/>')}
    <path d="M93 3h7v11h-7z" fill="#fff"/><path d="M92 1h9v3h-9z" fill="#26736b"/><path d="M93 7h7v4h-7z" fill="#58b565"/>
    <path d="M49 24V16h13v8" fill="none" stroke="#6d7986" stroke-width="1.800"/><path d="M44 23h23v15H44z" fill="#3f8fd0"/><path d="M48 23v15M63 23v15" stroke="#2f6fae" stroke-width="1.600"/><path d="M52 27h7v5h-7z" fill="#ffd45c"/><g fill="#2b2328"><circle cx="48" cy="38.500" r="1.800"/><circle cx="63" cy="38.500" r="1.800"/></g>`,

  /* A binder full of paragraphs, a stamp, an objection on the screen and a ballot box */
  olaf: `
    <path d="M1-16h19v30H1z" fill="#2f6fae"/><path d="M1-16h4v30H1z" fill="#1f4a7a"/><path d="M8-13h9V4H8z" fill="#fff"/><path d="M15-9c-2-3-6-1-4 1l3 3c2 2-3 4-4 1M10-6c-1 2 4 4 4 4" fill="none" stroke="#2b2328" stroke-width="1.600"/><circle cx="12.500" cy="9" r="2" fill="#2b2328"/><path d="M20-12h7v26h-7z" fill="#e8462f"/><path d="M22-8h3V2h-3z" fill="#fff"/>
    <path d="M36 11h22v3H36z" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/><path d="M38 7h9v4h-9z" fill="#7a4a22"/><path d="M41 2h3v5h-3z" fill="#7a4a22"/><circle cx="42.500" cy="2" r="2.600" fill="#c98b47"/><path d="M50 12.500h6" stroke="#e8462f" stroke-width="1.500"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#fff"/><path d="M77 5l6 5M83 5l-6 5" stroke="#e8462f" stroke-width="2"/>')}
    <path d="M97 14V-6" stroke="#8f5c27" stroke-width="2"/><path d="M89-17h16V-4H89z" fill="#ffd45c" stroke="#8f5c27" stroke-width="1"/><path d="M97-15v6" stroke="#2b2328" stroke-width="2.400"/><circle cx="97" cy="-6.500" r="1.400" fill="#2b2328"/>
    <path d="M53 18h9v8h-9z" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/><path d="M55.500 21l1.500 2 3-4" fill="none" stroke="#e8462f" stroke-width="1.300"/><path d="M44 25h27v15H44z" fill="#6d7986"/><path d="M44 25h27v4H44z" fill="#39424e"/><path d="M50 27h15" stroke="#fff" stroke-width="1.300"/>`,

  /* A tower of contracts with a seal, a fountain pen, scales and law books */
  fatou: `
    <path d="M1 10h25v4H1z" fill="#fff"/><path d="M3 5h25v5H3z" fill="#e8dcc4"/><path d="M0 1h25v4H0z" fill="#fff"/><path d="M3-4h24v5H3z" fill="#e8dcc4"/><path d="M1-8h25v4H1z" fill="#fff"/><path d="M3-13h23v5H3z" fill="#e8dcc4"/><path d="M1 10h25M3 5h25M0 1h25M3-4h24M1-8h25" stroke="#9aa3ad" stroke-width=".900"/><path d="M12-13h4v27h-4z" fill="#b9322a"/><circle cx="14" cy="-1" r="4.500" fill="#e8462f"/><circle cx="14" cy="-1" r="2" fill="#b9322a"/>
    <path d="M36 11h20l2 3H34z" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/><path d="M39 12.500q2-2 4 0t4 0" fill="none" stroke="#2f6fae" stroke-width="1.200"/><path d="M48 12l9-11" stroke="#2b2328" stroke-width="3" stroke-linecap="round"/><path d="M47 13l3-3" stroke="#ffc53a" stroke-width="2"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#fff"/><path d="M74 5.500h12M74 7.200h12" stroke="#9aa3ad"/><path d="M74 9.500h5" stroke="#e8462f" stroke-width="1.500"/>')}
    <path d="M97 12v-23" stroke="#dd9a14" stroke-width="2.200"/><path d="M89-8l16-3" stroke="#dd9a14" stroke-width="1.800"/><path d="M89-8l-4 9h8zM105-11l-4 9h8z" fill="none" stroke="#dd9a14" stroke-width="1"/><path d="M84 1h10c0 5-10 5-10 0zM100-2h10c0 5-10 5-10 0z" fill="#ffc53a"/><path d="M91 11h12v3H91z" fill="#dd9a14"/>
    <path d="M42 35h28v5H42z" fill="#26736b"/><path d="M44 30h25v5H44z" fill="#b9322a"/><path d="M42 25h26v5H42z" fill="#2f6fae"/><path d="M47 25v5M63 25v5M49 30v5M64 30v5M47 35v5M65 35v5" stroke="#ffd45c" stroke-width="1.500"/>`,

  /* The cycle helmet, an apple core, a wind turbine and the worms, who need their rest */
  leif: `
    <path d="M0 9C-1-8 27-10 30 7l-3 2z" fill="#f0a22e"/><path d="M6 3c1-5 4-7 7-8l-1 8zM15 2V-6c4 0 6 2 8 7z" fill="#39424e"/><path d="M0 9h27l3-2v3H0z" fill="#fff"/><path d="M5 10c1 5 10 5 13 0" fill="none" stroke="#39424e" stroke-width="1.600"/>
    <path d="M37 3h10l-1.500 11h-7z" fill="#c98b47"/><path d="M37.500 6h9v3h-9z" fill="#58b565"/><path d="M53 5c2 1 6 1 8 0-2 3-2 6 0 9h-8c2-3 2-6 0-9z" fill="#ffe08a"/><path d="M52 4h10v2H52zM52 12.500h10V14H52z" fill="#e8462f"/><path d="M57 4l1-3" stroke="#7a4a22" stroke-width="1.300"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#d9f0d0"/><path d="M76 10c0-5 4-5 8-5 0 4-3 6-8 5z" fill="#3f9a4d"/>')}
    <path d="M96-7h2.500l1.500 21h-5.500z" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/><path d="M97-7l-1-13 4 2zM97-7l12 5-3 3zM97-7L87 1l-1-4z" fill="#fff" stroke="#9aa3ad" stroke-width=".800"/><circle cx="97" cy="-7" r="1.800" fill="#e8462f"/>
    <path d="M43 27c2-5 25-5 27 0z" fill="#5b3420"/><path d="M48 26c-1-7 5-7 4-2M62 26c0-8 6-6 5-1" fill="none" stroke="#f08fa6" stroke-width="2.800" stroke-linecap="round"/><path d="M42 27h29v13H42z" fill="#c9995c"/><path d="M42 31.500h29M42 36h29" stroke="#8f5c27" stroke-width="1.300"/><path d="M58 38c-3-5 3-4 1-8" fill="none" stroke="#f08fa6" stroke-width="2.200" stroke-linecap="round"/>`,

  /* A spine on a stand, dumbbells, the first-aid box and the ball used instead of a chair */
  beate: `
    <path d="M13 14v-32h6" fill="none" stroke="#39424e" stroke-width="1.800"/><path d="M5 12h16v2H5z" fill="#39424e"/><path d="M15-17h9v4h-9zM16-12h9v4h-9zM17-7h9v4h-9zM16-2h9v4h-9zM15 3h9v4h-9z" fill="#fff" stroke="#9aa3ad" stroke-width=".900"/><path d="M12 8h15l-4 5h-7z" fill="#e8dcc4" stroke="#9aa3ad" stroke-width=".900"/>
    <path d="M38 11h18" stroke="#9aa3ad" stroke-width="2.200"/><path d="M36 7h5v7h-5zM54 7h5v7h-5z" fill="#e56f8c"/>
    ${screen('<path d="M72 4h16v7H72z" fill="#fff"/><path d="M73 8h4l1.500-3 2 5 1.500-2h5" fill="none" stroke="#e8462f" stroke-width="1.300"/>')}
    <path d="M94 1v-3h7v3" fill="none" stroke="#39424e" stroke-width="1.600"/><path d="M89 1h17v13H89z" fill="#3f9a4d"/><path d="M97.500 3.500v8M93.500 7.500h8" stroke="#fff" stroke-width="2.800"/>
    <ellipse cx="55" cy="32.500" rx="13" ry="7.500" fill="#8d5aa3"/><path d="M44 29q11-4 22 0M42.500 33q12.500-3 25 0M45 37q10-2 20 0" fill="none" stroke="#b98acb" stroke-width="1.400"/>`,
};

/* who: the person at the desk, or nobody */
export const belongings = (who?: Person) => (who ? things[who] : nobody);
