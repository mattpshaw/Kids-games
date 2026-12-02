/* Squishy round creatures (original designs) + garden. 120×100 box. */
(function (G) {
'use strict';
// id, name, rarity, body, belly, ears, extras
const L = [
  ['capy', 'Cuddly Capybara', 'common', '#b98055', '#e3b98f', 'tiny', 'capy'],
  ['bunny', 'Bubblegum Bunny', 'common', '#f7a8c8', '#ffe1ee', 'bunny', ''],
  ['kitty', 'Leopard Kitty', 'common', '#f1c27d', '#fff1d6', 'cat', 'leopard'],
  ['bear', 'Honey Bear', 'common', '#c98a4b', '#f3d3a6', 'round', ''],
  ['panda', 'Pudding Panda', 'common', '#f7f5f2', '#ffffff', 'roundDark', 'panda'],
  ['piglet', 'Peachy Piglet', 'common', '#ffb3b8', '#ffd6d9', 'pig', 'snout'],
  ['chick', 'Sunny Chick', 'common', '#ffd84d', '#fff2b3', 'tuft', 'beak'],
  ['frog', 'Froggy Pop', 'common', '#8ad97a', '#d9f7c9', 'frog', ''],
  ['hedgehog', 'Hazel Hedgehog', 'common', '#e8c9a3', '#fbe9d2', 'spikes', 'nose'],
  ['penguin', 'Pip Penguin', 'common', '#3e4a6b', '#ffffff', 'none', 'beak'],
  ['sheep', 'Marshmallow Sheep', 'common', '#fff8f0', '#ffffff', 'wool', 'face'],
  ['mouse', 'Minty Mouse', 'common', '#b9e8dc', '#e8fbf5', 'mouse', 'nose'],
  ['duck', 'Daisy Duck', 'common', '#fff3a6', '#fffbe0', 'tuft', 'bill'],
  ['fox', 'Fizzy Fox', 'common', '#ff9a55', '#fff0e2', 'fox', 'nose'],
  ['koala', 'Cloudy Koala', 'common', '#b8bfcc', '#e8ebf1', 'koala', 'bignose'],
  ['pinkleo', 'Pink Leopard', 'rare', '#ff8fc2', '#ffd6ea', 'cat', 'leopard'],
  ['axolotl', 'Axie Axolotl', 'rare', '#ffb0d0', '#ffe2ef', 'gills', ''],
  ['sloth', 'Snoozy Sloth', 'rare', '#b59a84', '#e9dccf', 'none', 'sloth'],
  ['owl', 'Hoot Owl', 'rare', '#a98bd9', '#efe5ff', 'tufts', 'owl'],
  ['seal', 'Splash Seal', 'rare', '#cfdbe6', '#f3f7fb', 'none', 'whisk'],
  ['bluecat', 'Blueberry Cat', 'rare', '#7fb6ff', '#dcecff', 'cat', 'stripes'],
  ['unicorn', 'Rainbow Unicorn', 'legendary', '#fff4fb', '#ffffff', 'horn', 'mane'],
  ['dragon', 'Sweetie Dragon', 'legendary', '#8fe0c9', '#e7fff7', 'horns', 'wings']
].map(x => ({ id: x[0], name: x[1], rarity: x[2], b: x[3], belly: x[4], ears: x[5], x: x[6] }));
const POND = new Set(['frog', 'duck', 'axolotl', 'penguin', 'seal']);

const BODY = 'M60 18 C94 18 110 40 110 64 C110 88 90 96 60 96 C30 96 10 88 10 64 C10 40 26 18 60 18Z';
function ears(c) {
  const b = c.b, d = c.ears;
  if (d === 'tiny' || d === 'round') { const r = d === 'tiny' ? 7 : 13; return `<circle cx="34" cy="${d === 'tiny' ? 22 : 24}" r="${r}" fill="${b}"/><circle cx="86" cy="${d === 'tiny' ? 22 : 24}" r="${r}" fill="${b}"/>${d === 'round' ? `<circle cx="34" cy="24" r="7" fill="${c.belly}"/><circle cx="86" cy="24" r="7" fill="${c.belly}"/>` : ''}`; }
  if (d === 'roundDark') return `<circle cx="32" cy="24" r="13" fill="#2b2b33"/><circle cx="88" cy="24" r="13" fill="#2b2b33"/>`;
  if (d === 'bunny') return `<ellipse cx="42" cy="10" rx="10" ry="24" fill="${b}" transform="rotate(-10 42 20)"/><ellipse cx="78" cy="10" rx="10" ry="24" fill="${b}" transform="rotate(10 78 20)"/><ellipse cx="42" cy="12" rx="5" ry="16" fill="#ff7fae" transform="rotate(-10 42 20)"/><ellipse cx="78" cy="12" rx="5" ry="16" fill="#ff7fae" transform="rotate(10 78 20)"/>`;
  if (d === 'cat' || d === 'fox') { const h = d === 'fox' ? 4 : 10; return `<path d="M22 40 L28 ${h} L50 26Z M98 40 L92 ${h} L70 26Z" fill="${b}"/><path d="M29 32 L31 ${h + 12} L43 27Z M91 32 L89 ${h + 12} L77 27Z" fill="${d === 'fox' ? '#3b2a22' : '#ff9cc4'}" opacity=".8"/>`; }
  if (d === 'pig') return `<path d="M26 30 L30 12 L46 24Z M94 30 L90 12 L74 24Z" fill="#ff8fa0"/>`;
  if (d === 'tuft') return `<path d="M56 20 C52 8 60 6 60 16 C62 4 70 8 64 20Z" fill="${b}"/>`;
  if (d === 'frog') return `<circle cx="38" cy="26" r="15" fill="${b}"/><circle cx="82" cy="26" r="15" fill="${b}"/><circle cx="38" cy="26" r="9" fill="#fff"/><circle cx="82" cy="26" r="9" fill="#fff"/><circle cx="40" cy="27" r="5" fill="#2b2b33"/><circle cx="84" cy="27" r="5" fill="#2b2b33"/><circle cx="42" cy="25" r="1.8" fill="#fff"/><circle cx="86" cy="25" r="1.8" fill="#fff"/>`;
  if (d === 'spikes') return `<path d="M12 62 L4 52 L16 48 L8 36 L22 34 L18 20 L32 24 L34 10 L46 18 L54 4 L62 16 L72 4 L78 18 L90 10 L90 24 L104 22 L100 34 L114 38 L106 48 L118 54 L108 62Z" fill="#8a5a3c"/>`;
  if (d === 'wool') return [[20, 40], [30, 24], [48, 16], [72, 16], [90, 24], [100, 40], [12, 60], [108, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#fff8f0" stroke="#e9ded2" stroke-width="1.5"/>`).join('');
  if (d === 'mouse') return `<circle cx="28" cy="26" r="17" fill="${b}"/><circle cx="92" cy="26" r="17" fill="${b}"/><circle cx="28" cy="26" r="10" fill="#ffc2d6"/><circle cx="92" cy="26" r="10" fill="#ffc2d6"/>`;
  if (d === 'koala') return `<circle cx="22" cy="32" r="19" fill="${b}"/><circle cx="98" cy="32" r="19" fill="${b}"/><circle cx="22" cy="32" r="11" fill="#fff"/><circle cx="98" cy="32" r="11" fill="#fff"/>`;
  if (d === 'gills') return `<g stroke="#ff6fa8" stroke-width="6" stroke-linecap="round"><path d="M16 46 L2 36"/><path d="M14 58 L0 56"/><path d="M18 34 L8 22"/><path d="M104 46 L118 36"/><path d="M106 58 L120 56"/><path d="M102 34 L112 22"/></g>`;
  if (d === 'tufts') return `<path d="M24 34 L22 10 L44 24Z M96 34 L98 10 L76 24Z" fill="${b}"/>`;
  if (d === 'horn') return `<path d="M54 22 L60 -4 L66 22Z" fill="#ffd86b"/><path d="M56 16 L64 12 M57 8 L63 5" stroke="#e8b53a" stroke-width="2"/><path d="M28 36 L34 16 L48 26Z M92 36 L86 16 L72 26Z" fill="${b}"/>`;
  if (d === 'horns') return `<path d="M36 24 L30 4 L46 20Z M84 24 L90 4 L74 20Z" fill="#ffd86b"/>`;
  return '';
}
function face(c) {
  const dark = c.ears === 'roundDark' || c.id === 'penguin';
  let s = '';
  if (c.x === 'panda') s += `<ellipse cx="44" cy="58" rx="10" ry="12" fill="#2b2b33" transform="rotate(-20 44 58)"/><ellipse cx="76" cy="58" rx="10" ry="12" fill="#2b2b33" transform="rotate(20 76 58)"/>`;
  if (c.x === 'sloth') s += `<ellipse cx="44" cy="58" rx="12" ry="8" fill="#7a5f4b" transform="rotate(15 44 58)"/><ellipse cx="76" cy="58" rx="12" ry="8" fill="#7a5f4b" transform="rotate(-15 76 58)"/><ellipse cx="60" cy="62" rx="24" ry="16" fill="#f3e8dc" opacity=".6"/>`;
  if (c.x === 'face') s += `<ellipse cx="60" cy="62" rx="26" ry="22" fill="#ffd9c7"/>`;
  if (c.x === 'owl') s += `<circle cx="44" cy="56" r="13" fill="#fff"/><circle cx="76" cy="56" r="13" fill="#fff"/>`;
  if (c.ears !== 'frog') { const ec = c.x === 'panda' || c.x === 'sloth' ? '#fff' : '#2b2b33';
    s += c.x === 'sloth' ? `<path d="M40 58 q4 3 8 0 M72 58 q4 3 8 0" stroke="#2b2b33" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
      : `<circle cx="45" cy="57" r="${c.x === 'owl' ? 6 : 5}" fill="${c.x === 'panda' ? '#2b2b33' : '#2b2b33'}"/><circle cx="75" cy="57" r="${c.x === 'owl' ? 6 : 5}" fill="#2b2b33"/><circle cx="47" cy="55" r="1.8" fill="#fff"/><circle cx="77" cy="55" r="1.8" fill="#fff"/>`; void ec; }
  s += `<ellipse cx="34" cy="68" rx="7" ry="4.5" fill="#ff7fae" opacity=".55"/><ellipse cx="86" cy="68" rx="7" ry="4.5" fill="#ff7fae" opacity=".55"/>`;
  if (c.x === 'beak') s += `<path d="M54 64 L66 64 L60 72Z" fill="#ff9f40"/>`;
  else if (c.x === 'bill') s += `<ellipse cx="60" cy="68" rx="10" ry="5" fill="#ff9f40"/>`;
  else if (c.x === 'snout') s += `<ellipse cx="60" cy="68" rx="9" ry="6.5" fill="#ff8fa0"/><circle cx="57" cy="68" r="1.6" fill="#b34a5a"/><circle cx="63" cy="68" r="1.6" fill="#b34a5a"/>`;
  else if (c.x === 'capy') s += `<rect x="44" y="60" width="32" height="20" rx="10" fill="#a06d45"/><circle cx="54" cy="66" r="2" fill="#4a2f1d"/><circle cx="66" cy="66" r="2" fill="#4a2f1d"/><path d="M56 73 q4 3 8 0" stroke="#4a2f1d" stroke-width="2" fill="none"/>`;
  else if (c.x === 'bignose') s += `<ellipse cx="60" cy="67" rx="7" ry="9" fill="#4a4f5c"/>`;
  else if (c.x === 'owl') s += `<path d="M56 64 L64 64 L60 71Z" fill="#ffb84d"/>`;
  else { s += `<ellipse cx="60" cy="65" rx="${c.x === 'nose' || c.x === 'whisk' ? 4 : 3}" ry="2.6" fill="#ff6f9f"/><path d="M55 69 q5 4 10 0" stroke="#2b2b33" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    if (c.x === 'whisk' || c.ears === 'cat') s += `<path d="M30 64 l-12 -2 M30 68 l-12 2 M90 64 l12 -2 M90 68 l12 2" stroke="#2b2b33" stroke-width="1.4" opacity=".5"/>`; }
  void dark; return s;
}
function inner(id) {
  const c = L.find(x => x.id === id); if (!c) return '';
  let s = `<ellipse cx="60" cy="97" rx="42" ry="4" fill="#000" opacity=".12"/>`;
  if (c.x === 'wings') s += `<path d="M14 54 C-6 34 0 18 14 28 C14 18 24 18 26 34Z M106 54 C126 34 120 18 106 28 C106 18 96 18 94 34Z" fill="#ffb0d0"/>`;
  if (c.x === 'mane') s += `<path d="M86 30 C108 34 112 52 104 70 C100 56 96 50 88 46Z" fill="#ff9fce"/><path d="M90 40 C110 48 110 64 100 80" stroke="#9fd8ff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M96 34 C114 44 116 60 110 72" stroke="#ffe07a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  s += ears(c) + `<path d="${BODY}" fill="${c.b}"/>`;
  if (c.id === 'penguin') s += `<path d="M60 30 C84 30 96 50 96 70 C96 88 80 94 60 94 C40 94 24 88 24 70 C24 50 36 30 60 30Z" fill="#fff"/>`;
  else s += `<ellipse cx="60" cy="80" rx="30" ry="14" fill="${c.belly}"/>`;
  if (c.x === 'leopard') s += [[22, 46], [98, 46], [20, 72], [100, 70], [34, 90], [86, 90], [60, 88], [44, 28], [76, 28], [60, 22]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 4.6 : 5.2}" ry="4" fill="#6b3f1f" transform="rotate(${i * 23} ${x} ${y})"/><circle cx="${x}" cy="${y}" r="2.1" fill="${c.id === 'pinkleo' ? '#ff5fa8' : '#d9963f'}"/>`).join('');
  if (c.x === 'stripes') s += `<path d="M50 22 q2 8 0 12 M60 20 v12 M70 22 q-2 8 0 12" stroke="#4f8fe0" stroke-width="4" stroke-linecap="round"/>`;
  s += face(c);
  s += `<ellipse cx="40" cy="96" rx="11" ry="5" fill="${c.id === 'penguin' || c.id === 'duck' || c.id === 'chick' ? '#ff9f40' : c.b}" stroke="#000" stroke-opacity=".08"/><ellipse cx="80" cy="96" rx="11" ry="5" fill="${c.id === 'penguin' || c.id === 'duck' || c.id === 'chick' ? '#ff9f40' : c.b}" stroke="#000" stroke-opacity=".08"/>`;
  s += `<ellipse cx="40" cy="36" rx="12" ry="6" fill="#fff" opacity=".35" transform="rotate(-25 40 36)"/>`;
  return s;
}
function svg(id, cls, locked) { const b = inner(id); return `<svg class="${cls || ''}" viewBox="-4 -8 128 110" aria-hidden="true">${locked ? `<g filter="url(#sil)">${b}</g>` : b}</svg>`; }
function egg(kind) {
  const base = kind === 'legendary' ? '#fff4fb' : kind === 'rare' ? '#f1c27d' : '#ffd6ea';
  let deco = '';
  if (kind === 'common') deco = [[34, 46], [64, 34], [70, 70], [40, 82]].map(([x, y]) => `<path d="M${x} ${y + 4} c-5 -5 -10 -1 -7 4 l7 7 7 -7 c3 -5 -2 -9 -7 -4z" fill="#ff7fae"/>`).join('');
  if (kind === 'rare') deco = [[30, 44], [60, 30], [72, 58], [40, 70], [62, 88], [26, 88]].map(([x, y]) => `<path d="M${x - 6} ${y} a6 6 0 1 1 12 0" stroke="#6b3f1f" stroke-width="3.5" fill="none"/><circle cx="${x}" cy="${y + 1}" r="3" fill="#c97d3a"/>`).join('');
  if (kind === 'legendary') deco = ['#ff7fae', '#ffb84d', '#ffe07a', '#8fe0c9', '#9fd8ff', '#c7a7ff'].map((c, i) => `<path d="M8 ${48 + i * 9} Q50 ${36 + i * 9} 92 ${48 + i * 9}" stroke="${c}" stroke-width="6" fill="none"/>`).join('');
  return `<svg class="egg" viewBox="0 0 100 120" aria-hidden="true"><defs><clipPath id="ec${kind}"><path d="M50 6 C76 6 92 50 92 72 C92 96 74 110 50 110 C26 110 8 96 8 72 C8 50 24 6 50 6Z"/></clipPath></defs><ellipse cx="50" cy="112" rx="30" ry="5" fill="#000" opacity=".15"/><path d="M50 6 C76 6 92 50 92 72 C92 96 74 110 50 110 C26 110 8 96 8 72 C8 50 24 6 50 6Z" fill="${base}"/><g clip-path="url(#ec${kind})">${deco}</g><path d="M30 22 C36 14 44 12 50 12" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>${kind !== 'common' ? `<path d="M78 16 l2 5 5 1 -5 2 -2 5 -2 -5 -5 -2 5 -1z" fill="#fff"/>` : ''}</svg>`;
}
/* Garden: rainbow sky, hills, toadstool houses, pond on the right */
const GRASS = [[60, 214], [170, 236], [280, 210], [120, 270], [240, 272], [360, 254], [30, 160], [210, 168], [330, 150], [430, 232], [480, 276], [80, 120]];
const WATERP = [[560, 236], [660, 248], [610, 190], [720, 206], [520, 196]];
const TOP = [[390, 70], [470, 96]];
function garden(owned) {
  const ids = L.map(c => c.id).filter(id => owned[id]); let g = 0, w = 0, t = 0;
  const place = ids.map(id => { const c = L.find(x => x.id === id); let p;
    if (c.rarity === 'legendary') p = TOP[t++ % TOP.length]; else if (POND.has(id)) p = WATERP[w++ % WATERP.length]; else p = GRASS[g++ % GRASS.length];
    return `<g transform="translate(${p[0] - 36} ${p[1] - 58}) scale(.6)"><g class="squish" style="animation-delay:${(id.length * .41) % 2.5}s">${inner(id)}</g></g>`; }).join('');
  const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0 v14" stroke="#4fae5c" stroke-width="2.5"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${6 * Math.cos(a * Math.PI / 180)}" cy="${6 * Math.sin(a * Math.PI / 180) - 2}" r="4.5" fill="${c}"/>`).join('')}<circle cx="0" cy="-2" r="3" fill="#ffe07a"/></g>`;
  const shroom = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="-6" width="24" height="30" rx="6" fill="#fff4e8"/><rect x="-5" y="6" width="10" height="18" rx="5" fill="#e0a77a"/><path d="M-34 -4 C-30 -40 30 -40 34 -4Z" fill="#ff5f9e"/>${[[-18, -18], [4, -28], [18, -12], [-4, -12]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.5" fill="#fff"/>`).join('')}</g>`;
  return `<svg class="hab" viewBox="0 0 800 340" role="img" aria-label="My squishy garden">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky-top)"/><stop offset="1" style="stop-color:var(--sky-bot)"/></linearGradient>
<clipPath id="gcl"><rect x="6" y="6" width="788" height="328" rx="26"/></clipPath></defs>
<g clip-path="url(#gcl)"><rect width="800" height="340" style="fill:url(#sky)"/>
${['#ff7fae', '#ffb84d', '#ffe07a', '#8fe0c9', '#9fd8ff', '#c7a7ff'].map((c, i) => `<path d="M${180 + i * 12} 230 A${240 - i * 12} ${200 - i * 12} 0 0 1 ${660 - i * 12} 230" stroke="${c}" stroke-width="12" fill="none" opacity=".55"/>`).join('')}
<g fill="#fff" opacity=".85"><ellipse cx="120" cy="58" rx="44" ry="16"/><ellipse cx="150" cy="48" rx="28" ry="16"/><ellipse cx="690" cy="66" rx="50" ry="16"/><ellipse cx="720" cy="54" rx="26" ry="14"/></g>
<path d="M0 150 C160 110 300 140 440 120 C560 104 680 120 800 112 L800 340 L0 340Z" style="fill:var(--hill2)"/>
<path d="M0 190 C140 160 320 200 460 178 C600 160 700 190 800 176 L800 340 L0 340Z" style="fill:var(--hill)"/>
<ellipse cx="630" cy="240" rx="150" ry="54" style="fill:var(--pond)"/><ellipse cx="630" cy="232" rx="130" ry="40" fill="#fff" opacity=".18"/>
<g fill="#66c36f"><path d="M540 262 a16 9 0 1 1 1 0 l-1 -9z"/><path d="M700 220 a14 8 0 1 1 1 0 l-1 -8z"/></g>
${shroom(80, 150, 1.1)}${shroom(330, 128, .8)}${shroom(460, 160, .7)}
${flower(30, 250, '#ff7fae')}${flower(200, 300, '#c7a7ff')}${flower(310, 300, '#ffb84d')}${flower(420, 290, '#ff7fae')}${flower(760, 300, '#9fd8ff')}${flower(150, 196, '#ffe07a')}
${place}</g>
<rect x="6" y="6" width="788" height="328" rx="26" fill="none" style="stroke:var(--frame)" stroke-width="6"/></svg>`;
}
G.SQ = { list: L, svg, egg, garden }; if (typeof module !== 'undefined') module.exports = G.SQ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
