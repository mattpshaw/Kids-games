/* Creature roster + SVG drawings (each drawn in a 120×80 box, facing right). */
(function (G) {
'use strict';
const C = [
  // id, name, kind, rarity, body, second, pattern/extra
  ['leo', 'Leopard Gecko', 'lizard', 'common', '#f4c542', '#4a2f17', 'spots gecko'],
  ['crest', 'Crested Gecko', 'lizard', 'common', '#e38b3f', '#a84f1c', 'crest gecko'],
  ['beardie', 'Bearded Dragon', 'lizard', 'common', '#d8a86c', '#9c6a35', 'bands beard'],
  ['veiled', 'Veiled Chameleon', 'chameleon', 'common', '#5cbb5d', '#f2c94c', 'stripes'],
  ['anole', 'Green Anole', 'lizard', 'common', '#47c26a', '#2a8a45', 'dewlap'],
  ['skink', 'Blue-tongued Skink', 'lizard', 'common', '#bba487', '#6a5641', 'bands tongue'],
  ['neon', 'Neon Tetra', 'fish', 'common', '#cfd8e3', '#1d8cf0', 'neon'],
  ['goldfish', 'Goldfish', 'fish', 'common', '#f39a33', '#ffd08a', ''],
  ['clown', 'Clownfish', 'fish', 'common', '#f37021', '#ffffff', 'clown'],
  ['angel', 'Angelfish', 'fish', 'common', '#e6e9ee', '#3c3f46', 'angel'],
  ['cherry', 'Cherry Shrimp', 'shrimp', 'common', '#e5383b', '#ff8a8c', ''],
  ['blueshrimp', 'Blue Dream Shrimp', 'shrimp', 'common', '#2f6fd6', '#8ab8ff', ''],
  ['treefrog', 'Red-eyed Tree Frog', 'frog', 'common', '#55c25a', '#e8392f', 'red'],
  ['turtle', 'Musk Turtle', 'turtle', 'common', '#6b7b4a', '#3d4a2a', ''],
  ['corn', 'Corn Snake', 'snake', 'common', '#f08a4b', '#b8442a', ''],
  ['panther', 'Panther Chameleon', 'chameleon', 'rare', '#2fb7c4', '#f05a7e', 'stripes rainbow'],
  ['betta', 'Betta Fish', 'fish', 'rare', '#7b4bd6', '#e14b8c', 'betta'],
  ['axolotl', 'Axolotl', 'axolotl', 'rare', '#f6a9c1', '#e05a8a', ''],
  ['dart', 'Blue Poison Dart Frog', 'frog', 'rare', '#2a6fe0', '#0d1f4a', 'spots'],
  ['bumble', 'Bumblebee Shrimp', 'shrimp', 'rare', '#f2c230', '#222222', 'bands'],
  ['puffer', 'Pufferfish', 'fish', 'rare', '#f2d36b', '#7a5b1e', 'puffer'],
  ['owl', 'Spellbook Owl', 'owl', 'legendary', '#f4efe2', '#c9962c', ''],
  ['dragon', 'Moon Dragon', 'dragon', 'legendary', '#5fd3bf', '#e8b53a', '']
].map(c => ({ id: c[0], name: c[1], kind: c[2], rarity: c[3], b: c[4], s: c[5], x: c[6] }));
const WATER = new Set(['fish', 'shrimp', 'axolotl']);

const eye = (x, y, r, slit) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><${slit ? `ellipse rx="${r * .28}" ry="${r * .8}"` : `circle r="${r * .55}"`} cx="${x + r * .15}" cy="${y}" fill="#1b1b1b"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .22}" fill="#fff"/>`;
const shade = `<ellipse cx="60" cy="74" rx="34" ry="4" fill="#000" opacity=".14"/>`;
function lizard(c) {
  const x = c.x; let s = shade;
  s += `<path d="M36 50 Q16 54 4 68 Q22 62 38 58Z" fill="${c.b}"/>`;
  s += `<g stroke="${c.b}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M44 54 L36 68"/><path d="M50 56 L56 69"/><path d="M72 54 L66 68"/><path d="M78 54 L86 67"/></g>`;
  s += `<ellipse cx="58" cy="48" rx="27" ry="12" fill="${c.b}"/><ellipse cx="58" cy="53" rx="20" ry="5" fill="#fff" opacity=".22"/>`;
  s += `<ellipse cx="89" cy="42" rx="15" ry="10" fill="${c.b}"/>`;
  if (x.includes('spots')) s += [[46, 44], [56, 41], [66, 45], [52, 50], [62, 51], [40, 49], [86, 38], [72, 42]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.2" fill="${c.s}"/>`).join('');
  if (x.includes('bands')) s += [42, 52, 62, 72].map(a => `<path d="M${a} 37 q3 11 0 22" stroke="${c.s}" stroke-width="3.5" fill="none" opacity=".55"/>`).join('') + `<path d="M24 56 l2 6 M16 60 l2 5" stroke="${c.s}" stroke-width="3" opacity=".5"/>`;
  if (x.includes('crest')) s += `<path d="M80 34 l3 -5 l3 5 l3 -5 l3 5 l3 -4" stroke="${c.s}" stroke-width="2" fill="none"/>` + [36, 44, 52, 60, 68].map(a => `<path d="M${a} 37 l3 -4 l3 4" fill="${c.s}"/>`).join('');
  if (x.includes('beard')) s += `<path d="M80 49 l3 6 l3 -5 l3 6 l3 -5 l3 5 l2 -6" fill="${c.s}"/>` + [40, 48, 56, 64].map(a => `<path d="M${a} 37 l2 -4 l2 4" fill="${c.s}"/>`).join('');
  if (x.includes('dewlap')) s += `<ellipse cx="88" cy="53" rx="6" ry="5" fill="#f4718f"/>`;
  if (x.includes('tongue')) s += `<path d="M103 45 q6 1 8 -2 q-2 5 -8 4z" fill="#2f5bd6"/>`;
  s += `<path d="M96 46 q5 1 8 -2" stroke="#000" stroke-opacity=".35" stroke-width="1.4" fill="none"/>`;
  s += eye(92, 39, x.includes('gecko') ? 4.4 : 3.4, x.includes('gecko'));
  return s;
}
function chameleon(c) {
  const rb = c.x.includes('rainbow'); let s = shade;
  s += `<path d="M10 70 L112 70" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M34 46 C14 46 10 62 20 64 C28 66 30 56 22 56" stroke="${c.b}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += `<g stroke="${c.b}" stroke-width="6" stroke-linecap="round"><path d="M44 54 L42 69"/><path d="M76 54 L80 69"/></g>`;
  s += `<path d="M30 46 C32 28 58 22 78 30 C88 34 92 46 84 54 C70 62 40 62 30 46Z" fill="${c.b}"/>`;
  if (rb) s += `<path d="M36 50 C50 58 70 58 82 52" stroke="${c.s}" stroke-width="5" fill="none"/><path d="M38 40 C52 34 66 34 78 38" stroke="#f7d154" stroke-width="3" fill="none"/>`;
  else s += `<path d="M38 48 C52 54 68 54 80 48" stroke="${c.s}" stroke-width="3" fill="none" opacity=".8"/>`;
  s += `<path d="M78 30 L84 14 L98 36 Z" fill="${c.b}"/><path d="M82 32 L98 36 L102 46 L84 50Z" fill="${c.b}"/>`;
  s += `<circle cx="91" cy="40" r="6" fill="${c.b}" stroke="#000" stroke-opacity=".2"/>` + eye(92, 40, 3);
  return s;
}
function fish(c) {
  const x = c.x; let s = '';
  if (x === 'puffer') {
    s += `<g stroke="${c.s}" stroke-width="2">` + Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<path d="M${60 + Math.cos(a) * 24} ${40 + Math.sin(a) * 24} L${60 + Math.cos(a) * 31} ${40 + Math.sin(a) * 31}"/>`; }).join('') + '</g>';
    s += `<path d="M36 40 L22 30 L22 50Z" fill="${c.b}"/><circle cx="60" cy="40" r="25" fill="${c.b}"/><ellipse cx="60" cy="50" rx="18" ry="10" fill="#fff" opacity=".45"/>` + [[50, 30], [62, 26], [70, 34], [54, 38]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.2" fill="${c.s}"/>`).join('') + eye(76, 36, 4.2) + `<circle cx="84" cy="44" r="2" fill="${c.s}"/>`;
    return s;
  }
  if (x === 'angel') {
    s += `<path d="M56 22 L66 2 L74 26Z M56 58 L64 78 L74 54Z" fill="${c.b}"/><path d="M38 40 L24 28 L26 52Z" fill="${c.b}"/><ellipse cx="62" cy="40" rx="22" ry="20" fill="${c.b}"/>` + [52, 64, 76].map(a => `<path d="M${a} 20 L${a} 60" stroke="${c.s}" stroke-width="3.5" opacity=".8"/>`).join('') + eye(76, 36, 3.6);
    return s;
  }
  if (x === 'betta') s += `<path d="M38 40 C18 10 2 26 6 40 C2 56 18 72 38 40Z" fill="${c.s}" opacity=".9"/><path d="M48 30 C52 12 70 10 72 28Z M48 50 C52 72 72 70 70 52Z" fill="${c.s}" opacity=".85"/>`;
  else s += `<path d="M36 40 L14 26 L18 40 L14 54Z" fill="${x === 'clown' ? c.b : c.b}"/><path d="M50 27 Q60 16 72 26Z" fill="${c.b}"/>`;
  s += `<ellipse cx="60" cy="40" rx="27" ry="14" fill="${c.b}"/>`;
  if (x === 'neon') s += `<path d="M38 38 L84 36" stroke="${c.s}" stroke-width="5" stroke-linecap="round"/><path d="M40 46 Q60 52 72 44" stroke="#e63946" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (x === 'clown') s += [48, 64, 78].map((a, i) => `<path d="M${a} ${28 + i} Q${a + 4} 40 ${a} ${52 - i}" stroke="#1b1b1b" stroke-width="7" fill="none"/><path d="M${a} ${28 + i} Q${a + 4} 40 ${a} ${52 - i}" stroke="#fff" stroke-width="4.5" fill="none"/>`).join('');
  if (x === '') s += `<ellipse cx="60" cy="46" rx="18" ry="5" fill="${c.s}" opacity=".6"/>`;
  s += eye(78, 37, 3.8) + `<path d="M85 44 q2 1 3 0" stroke="#000" stroke-opacity=".4" fill="none"/>`;
  return s;
}
function shrimp(c) {
  let s = shade;
  s += `<g fill="${c.b}">` + [[34, 44, 7], [45, 38, 9], [57, 35, 10], [69, 36, 10], [80, 40, 9]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join('') + `</g>`;
  if (c.x === 'bands') s += [45, 69].map(a => `<circle cx="${a}" cy="${a === 45 ? 38 : 36}" r="${a === 45 ? 9 : 10}" fill="${c.s}"/>`).join('');
  s += `<path d="M28 46 L16 40 L18 54Z" fill="${c.b}"/><path d="M86 38 L104 34 L88 46Z" fill="${c.b}"/>`;
  s += `<g stroke="${c.s}" stroke-width="1.6" fill="none"><path d="M100 36 Q112 20 116 8"/><path d="M98 38 Q116 30 118 22"/>` + [44, 52, 60, 68, 76].map(a => `<path d="M${a} 46 l-2 12"/>`).join('') + `</g>`;
  s += `<ellipse cx="62" cy="31" rx="20" ry="4" fill="#fff" opacity=".35"/>` + eye(88, 36, 3);
  return s;
}
function frog(c) {
  let s = shade, spots = c.x === 'spots';
  s += `<path d="M30 60 C18 58 18 70 34 70 L50 70 Z M90 60 C102 58 102 70 86 70 L70 70Z" fill="${c.b}"/>`;
  s += `<ellipse cx="60" cy="52" rx="32" ry="18" fill="${c.b}"/><ellipse cx="60" cy="58" rx="20" ry="9" fill="#fff" opacity=".35"/>`;
  if (spots) s += [[44, 46], [56, 42], [70, 48], [62, 54], [78, 44]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="${c.s}"/>`).join('');
  s += `<circle cx="46" cy="36" r="9" fill="${c.b}"/><circle cx="74" cy="36" r="9" fill="${c.b}"/>`;
  const ec = c.x === 'red' ? c.s : '#1b1b1b';
  s += `<circle cx="46" cy="35" r="6" fill="${c.x === 'red' ? ec : '#fff'}"/><circle cx="74" cy="35" r="6" fill="${c.x === 'red' ? ec : '#fff'}"/><ellipse cx="46" cy="35" rx="1.6" ry="4" fill="#111"/><ellipse cx="74" cy="35" rx="1.6" ry="4" fill="#111"/>`;
  s += `<path d="M48 56 Q60 63 72 56" stroke="#000" stroke-opacity=".35" stroke-width="1.8" fill="none"/><g stroke="${c.b}" stroke-width="6" stroke-linecap="round"><path d="M44 64 L40 72"/><path d="M76 64 L80 72"/></g>`;
  return s;
}
function axolotl(c) {
  let s = shade;
  s += `<path d="M30 48 C14 44 6 52 4 58 C14 56 22 58 32 56Z" fill="${c.b}" opacity=".85"/>`;
  s += `<ellipse cx="54" cy="50" rx="28" ry="11" fill="${c.b}"/><g stroke="${c.b}" stroke-width="5" stroke-linecap="round"><path d="M40 58 L36 68"/><path d="M66 58 L70 68"/></g>`;
  s += `<ellipse cx="86" cy="44" rx="18" ry="14" fill="${c.b}"/>`;
  s += `<g stroke="${c.s}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M76 34 Q70 22 66 20"/><path d="M74 38 Q64 30 60 30"/><path d="M76 50 Q66 56 62 58"/></g>`;
  s += `<circle cx="94" cy="40" r="2.6" fill="#1b1b1b"/><circle cx="94.8" cy="39.2" r=".8" fill="#fff"/><path d="M92 50 Q98 54 103 49" stroke="#7a2a45" stroke-width="1.8" fill="none"/><circle cx="98" cy="46" r="2.4" fill="${c.s}" opacity=".45"/>`;
  return s;
}
function turtle(c) {
  let s = shade;
  s += `<g fill="${c.b}"><ellipse cx="38" cy="64" rx="7" ry="5"/><ellipse cx="80" cy="64" rx="7" ry="5"/><path d="M84 52 C96 44 108 46 108 54 C108 60 98 62 86 58Z"/></g>`;
  s += `<path d="M24 60 C24 28 96 28 96 60Z" fill="${c.s}"/><g stroke="${c.b}" stroke-width="2.4" fill="none"><path d="M46 38 L60 34 L74 38 L74 52 L60 56 L46 52Z"/><path d="M46 38 L34 48 M74 38 L86 48 M46 52 L32 58 M74 52 L88 58 M60 34 L60 32"/></g>`;
  s += `<path d="M24 60 L96 60" stroke="${c.b}" stroke-width="4"/>` + eye(100, 51, 2.6);
  return s;
}
function snake(c) {
  let s = shade;
  s += `<path d="M10 64 C24 40 40 72 56 56 C70 42 80 60 92 48" stroke="${c.b}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M10 64 C24 40 40 72 56 56 C70 42 80 60 92 48" stroke="${c.s}" stroke-width="9" fill="none" stroke-dasharray="6 7" stroke-linecap="round"/>`;
  s += `<ellipse cx="98" cy="44" rx="12" ry="8" fill="${c.b}"/><path d="M109 46 l7 1 m-7 -1 l6 4" stroke="#d6244f" stroke-width="1.5"/>` + eye(102, 41, 2.6);
  return s;
}
function owl(c) {
  let s = shade;
  s += `<path d="M30 70 L90 70" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M42 18 L46 6 L52 16Z M78 18 L74 6 L68 16Z" fill="${c.b}"/><ellipse cx="60" cy="42" rx="24" ry="28" fill="${c.b}"/>`;
  s += `<path d="M36 40 C28 52 32 64 42 68 Z M84 40 C92 52 88 64 78 68Z" fill="#d9cdb0"/><ellipse cx="60" cy="52" rx="14" ry="15" fill="#fff8ea"/>` + [46, 54, 62].map(b => `<path d="M54 ${b} l3 3 l3 -3 M60 ${b + 2} l3 3 l3 -3" stroke="${c.s}" stroke-width="1.5" fill="none"/>`).join('');
  s += `<circle cx="50" cy="32" r="9" fill="${c.s}"/><circle cx="70" cy="32" r="9" fill="${c.s}"/><circle cx="50" cy="32" r="5" fill="#1b1b1b"/><circle cx="70" cy="32" r="5" fill="#1b1b1b"/><circle cx="52" cy="30" r="1.6" fill="#fff"/><circle cx="72" cy="30" r="1.6" fill="#fff"/><path d="M57 38 L63 38 L60 44Z" fill="#e0a12a"/>`;
  s += `<path d="M96 14 l2 5 5 1 -5 2 -2 5 -2 -5 -5 -2 5 -1z" fill="${c.s}"/>`;
  return s;
}
function dragon(c) {
  let s = `<path d="M50 40 C40 10 66 2 78 10 C72 18 74 24 80 26 C70 30 62 34 56 42Z" fill="${c.s}" opacity=".85"/><path d="M50 40 C58 20 70 14 78 10" stroke="#fff" stroke-opacity=".5" fill="none"/>`;
  s += lizard({ b: c.b, s: c.s, x: 'spots' }).replace(/<circle cx="(\d+)" cy="(\d+)" r="2.2"/g, '<circle cx="$1" cy="$2" r="1.6"');
  s += `<path d="M86 33 L84 22 L90 31Z M94 32 L96 21 L98 32Z" fill="${c.s}"/><ellipse cx="58" cy="54" rx="20" ry="4" fill="${c.s}" opacity=".7"/>`;
  return s;
}
const DRAW = { lizard, chameleon, fish, shrimp, frog, axolotl, turtle, snake, owl, dragon };
function inner(id) { const c = C.find(x => x.id === id); return c ? DRAW[c.kind](c) : ''; }
function svg(id, cls, locked) {
  const body = inner(id);
  return `<svg class="${cls || ''}" viewBox="0 0 120 80" aria-hidden="true">${locked ? `<g filter="url(#sil)" opacity=".9">${body}</g>` : body}</svg>`;
}
function egg(kind) {
  const col = kind === 'legendary' ? ['#5fd3bf', '#e8b53a'] : kind === 'rare' ? ['#f2c94c', '#8b2131'] : ['#dff5ec', '#2bb5a4'];
  return `<svg class="egg" viewBox="0 0 100 120" aria-hidden="true"><ellipse cx="50" cy="112" rx="30" ry="5" fill="#000" opacity=".15"/><path d="M50 6 C76 6 92 50 92 72 C92 96 74 110 50 110 C26 110 8 96 8 72 C8 50 24 6 50 6Z" fill="${col[0]}" stroke="#0d3532" stroke-opacity=".15" stroke-width="2"/>` +
    [[34, 40, 6], [62, 30, 4], [70, 62, 7], [40, 76, 5], [58, 92, 4], [26, 60, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col[1]}" opacity=".75"/>`).join('') +
    `<path d="M30 22 C36 14 44 12 50 12" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>` +
    (kind !== 'common' ? `<path d="M76 18 l2 5 5 1 -5 2 -2 5 -2 -5 -5 -2 5 -1z" fill="#fff"/>` : '') + `</svg>`;
}

/* Habitat scene: vivarium (left) + aquarium (right) with owned creatures placed */
const LAND = [[40, 196, 1], [168, 214, .95], [270, 190, .9], [90, 250, 1], [214, 254, .95], [300, 246, .85], [30, 140, .8], [130, 160, .8], [250, 140, .8], [170, 270, .9]];
const WAT = [[440, 70, .9], [590, 50, .85], [680, 120, .9], [470, 150, .95], [610, 160, .8], [700, 50, .75], [520, 100, .8]];
const BOT = [[440, 256, .8], [560, 266, .85], [680, 256, .8], [500, 240, .75], [640, 236, .7]];
function habitat(owned) {
  const ids = C.map(c => c.id).filter(id => owned[id]);
  let land = 0, wat = 0, bot = 0, perch = 0;
  const place = ids.map(id => {
    const c = C.find(x => x.id === id); let p;
    if (c.kind === 'owl' || c.kind === 'dragon') { p = [[236, 58, .85], [120, 64, .85]][perch++ % 2]; }
    else if (c.kind === 'fish') p = WAT[wat++ % WAT.length];
    else if (c.kind === 'shrimp' || c.kind === 'axolotl') p = BOT[bot++ % BOT.length];
    else p = LAND[land++ % LAND.length];
    const anim = c.kind === 'fish' ? 'swim' : c.kind === 'shrimp' || c.kind === 'axolotl' ? 'bob' : 'breathe';
    return `<g transform="translate(${p[0]} ${p[1]}) scale(${p[2]})"><g class="${anim}" style="animation-delay:${(id.length * 0.37) % 2}s">${inner(id)}</g></g>`;
  }).join('');
  const plants = (x, y, h, col) => `<path d="M${x} ${y} C${x - 10} ${y - h * .4} ${x + 8} ${y - h * .7} ${x - 4} ${y - h}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x + 4} ${y} C${x + 16} ${y - h * .4} ${x} ${y - h * .6} ${x + 12} ${y - h * .9}" stroke="${col}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<svg class="hab" viewBox="0 0 800 340" role="img" aria-label="My vivarium and aquarium">
<defs>
<linearGradient id="viv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--viv-top)"/><stop offset="1" style="stop-color:var(--viv-bot)"/></linearGradient>
<linearGradient id="aq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--aq-top)"/><stop offset="1" style="stop-color:var(--aq-bot)"/></linearGradient>
<radialGradient id="lamp" cx=".7" cy="0" r=".7"><stop offset="0" stop-color="#ffd36b" stop-opacity=".55"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
<clipPath id="cl1"><rect x="14" y="14" width="372" height="312" rx="18"/></clipPath><clipPath id="cl2"><rect x="414" y="14" width="372" height="312" rx="18"/></clipPath>
</defs>
<g clip-path="url(#cl1)"><rect x="14" y="14" width="372" height="312" fill="url(#viv)"/><rect x="14" y="14" width="372" height="200" fill="url(#lamp)"/>
<path d="M14 268 C100 250 220 280 386 256 L386 326 L14 326Z" style="fill:var(--sand)"/>
<path d="M300 300 C300 250 380 240 386 290 L386 326 L290 326Z" style="fill:var(--rock)"/><path d="M14 290 C30 250 90 260 96 300 L96 326 L14 326Z" style="fill:var(--rock)" opacity=".85"/>
<path d="M30 110 C120 96 200 120 380 70" stroke="#8a5a33" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M200 108 C220 90 240 92 256 80" stroke="#8a5a33" stroke-width="7" stroke-linecap="round" fill="none"/>
${plants(360, 300, 90, '#3f9b54')}${plants(116, 300, 60, '#4daf5f')}${plants(24, 230, 70, '#3f9b54')}</g>
<g clip-path="url(#cl2)"><rect x="414" y="14" width="372" height="312" fill="url(#aq)"/>
<path d="M470 14 L430 326 M560 14 L540 326 M660 14 L700 326" stroke="#fff" stroke-opacity=".08" stroke-width="30"/>
<path d="M414 290 C500 280 640 300 786 284 L786 326 L414 326Z" style="fill:var(--gravel)"/>
${plants(430, 300, 150, '#2e8a63')}${plants(760, 300, 120, '#36a06f')}${plants(612, 300, 80, '#2e8a63')}
<g class="bubbles" fill="#fff" opacity=".55"><circle cx="520" cy="300" r="4"/><circle cx="528" cy="300" r="2.5"/><circle cx="726" cy="300" r="3.5"/><circle cx="640" cy="300" r="2.5"/></g></g>
${place}
<rect x="14" y="14" width="372" height="312" rx="18" fill="none" style="stroke:var(--frame)" stroke-width="6"/><rect x="414" y="14" width="372" height="312" rx="18" fill="none" style="stroke:var(--frame)" stroke-width="6"/>
<path d="M30 26 L130 26" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/><path d="M430 26 L530 26" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
</svg>`;
}
const CR = { list: C, svg, egg, habitat, WATER };
G.CR = CR; if (typeof module !== 'undefined') module.exports = CR;
})(typeof globalThis !== 'undefined' ? globalThis : this);
