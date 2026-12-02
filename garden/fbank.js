/* Year 1, stretching towards Year 2): phonics, tricky words, reading, maths.
   Every question has `say` (spoken by the voice) and `show` (on screen). Pure functions; exposes FB. */
(function (G) {
'use strict';
function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
function mulberry(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rng(seed) { const r = mulberry(hashStr(String(seed))); return {
  f: r, i: (a, b) => a + Math.floor(r() * (b - a + 1)), pick: arr => arr[Math.floor(r() * arr.length)],
  shuffle: arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } }; }

/* spread: sorted numeric options with the answer in a random position */
function spread(r, c, wrongs, n, step) {
  const pool = [...new Set(wrongs.concat([1, 2, 3, 4].flatMap(k => [c - k * step, c + k * step])))].filter(v => v !== c && v >= 0 && Number.isInteger(v));
  const lo = r.shuffle(pool.filter(v => v < c)), hi = r.shuffle(pool.filter(v => v > c));
  let p = r.i(0, n - 1); p = Math.min(p, lo.length); if (n - 1 - p > hi.length) p = n - 1 - hi.length;
  const opts = lo.slice(0, p).concat([c], hi.slice(0, n - 1 - p)).sort((a, b) => a - b).map(String);
  return { opts, a: opts.indexOf(String(c)) };
}
/* mc builder: opts are display strings (html allowed, my own), optional sort */
function mc(r, topic, say, show, correct, wrongs, ex, o) {
  o = o || {}; if (o.sort && typeof correct === 'number') { const n = o.n || 3; return Object.assign({ kind: 'mc', topic, say, show, ex }, o, spread(r, correct, wrongs, n, 1)); } const w = []; for (const x of wrongs) if (String(x) !== String(correct) && !w.map(String).includes(String(x))) w.push(x);
  let opts = [correct].concat(w.slice(0, (o.n || 3) - 1));
  opts = o.sort ? opts.sort((a, b) => a - b) : r.shuffle(opts);
  return Object.assign({ kind: 'mc', topic, say, show, opts: opts.map(String), a: opts.map(String).indexOf(String(correct)), ex }, o);
}

/* ---------- pictures (my own SVG) ---------- */
const HEART = (x, y, c) => `<path d="M${x} ${y + 5} c-6 -6 -12 -1 -8 5 l8 8 8 -8 c4 -6 -2 -11 -8 -5z" fill="${c}"/>`;
function dots(n, kind) { // rows of 5, ten-frame style
  const per = 5, rows = Math.ceil(n / per), W = per * 34 + 10, H = rows * 34 + 10; let s = `<svg class="pic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${n} things">`;
  for (let i = 0; i < n; i++) { const x = 22 + (i % per) * 34 + (Math.floor(i / 10)) * 0, y = 12 + Math.floor(i / per) * 34; s += kind === 'heart' ? HEART(x, y, '#e0488b') : kind === 'star' ? `<path transform="translate(${x - 13} ${y - 4}) scale(.82)" d="M16 3l3.9 8.1 8.9 1.2-6.5 6.2 1.6 8.8L16 23.1l-7.9 4.2 1.6-8.8-6.5-6.2 8.9-1.2z" fill="#f2b632"/>` : `<circle cx="${x}" cy="${y + 10}" r="12" fill="#7fd6c2"/>`; }
  return s + '</svg>';
}
function tenFrame(n) { let s = `<svg class="pic" viewBox="0 0 230 96" width="230" height="96" role="img" aria-label="ten frame with ${n} counters">`;
  for (let i = 0; i < 10; i++) { const x = 8 + (i % 5) * 44, y = 6 + Math.floor(i / 5) * 44; s += `<rect x="${x}" y="${y}" width="42" height="42" rx="6" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/>` + (i < n ? `<circle cx="${x + 21}" cy="${y + 21}" r="14" fill="#e0488b"/>` : ''); }
  return s + '</svg>'; }
function clock(h, half) { const ma = half ? 180 : 0, ha = (h % 12) * 30 + (half ? 15 : 0); const P = (a, l) => `${60 + l * Math.sin(a * Math.PI / 180)} ${60 - l * Math.cos(a * Math.PI / 180)}`;
  let s = `<svg class="pic" viewBox="0 0 120 120" width="150" height="150" role="img" aria-label="clock"><circle cx="60" cy="60" r="54" fill="#fff" stroke="#3d1736" stroke-width="5"/>`;
  for (let i = 1; i <= 12; i++) { const [x, y] = P(i * 30, 41).split(' '); s += `<text x="${x}" y="${+y + 5}" font-size="13" text-anchor="middle" font-family="Andika,sans-serif" fill="#3d1736">${i}</text>`; }
  return s + `<path d="M60 60 L${P(ha, 26)}" stroke="#3d1736" stroke-width="6" stroke-linecap="round"/><path d="M60 60 L${P(ma, 40)}" stroke="#e0488b" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#3d1736"/></svg>`; }
const SHAPES = {
  circle: '<circle cx="40" cy="40" r="30"/>', square: '<rect x="12" y="12" width="56" height="56" rx="3"/>', triangle: '<path d="M40 8 L74 70 L6 70Z"/>',
  rectangle: '<rect x="4" y="22" width="72" height="38" rx="3"/>', star: '<path d="M40 6l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3z"/>',
  cube: '<path d="M18 28 L44 16 L68 28 L68 60 L44 72 L18 60Z"/><path d="M18 28 L44 40 L68 28 M44 40 L44 72" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5"/>',
  sphere: '<circle cx="40" cy="40" r="30"/><ellipse cx="30" cy="30" rx="9" ry="6" fill="#fff" opacity=".55"/>',
  cone: '<path d="M40 6 L66 64 A26 9 0 0 1 14 64Z"/><ellipse cx="40" cy="64" rx="26" ry="9" fill="#fff" opacity=".35"/>',
  cylinder: '<path d="M16 16 L16 64 A24 8 0 0 0 64 64 L64 16Z"/><ellipse cx="40" cy="16" rx="24" ry="8" fill="#fff" opacity=".45"/>'
};
const shapeSVG = k => `<svg class="shp" viewBox="0 0 80 80" width="80" height="80" fill="#e0488b">${SHAPES[k]}</svg>`;
const ALIEN = `<svg class="alien" viewBox="0 0 60 60" width="70" height="70" aria-hidden="true"><path d="M30 6c14 0 22 10 22 24s-8 24-22 24S8 44 8 30 16 6 30 6z" fill="#9be38b"/><path d="M20 8 L14 0 M40 8 L46 0" stroke="#5aa64e" stroke-width="3" stroke-linecap="round"/><circle cx="14" cy="0" r="3" fill="#f2b632"/><circle cx="46" cy="0" r="3" fill="#f2b632"/><circle cx="22" cy="26" r="6" fill="#fff"/><circle cx="38" cy="26" r="6" fill="#fff"/><circle cx="23" cy="27" r="3" fill="#222"/><circle cx="39" cy="27" r="3" fill="#222"/><path d="M22 40 q8 6 16 0" stroke="#2f6b26" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;
const W = w => `<span class="rd">${w}</span>`;

/* ---------- word data ---------- */
const HEAR = [ // [target, distractor, distractor] — say target, she taps the written word
  ['cat','cot','cut'],['dog','dig','dug'],['pig','peg','pin'],['sun','sat','bun'],['bed','bad','bud'],['hat','hit','hot'],['map','mop','nap'],['cup','cap','cub'],
  ['fox','fix','box'],['jam','ham','jet'],['leg','log','lag'],['net','nut','not'],['pen','pan','pin'],['red','rod','rid'],['rug','rag','bug'],['web','wet','wed'],
  ['zip','zap','lip'],['van','vet','fan'],['frog','from','fog'],['stop','step','spot'],['crab','crib','grab'],['milk','silk','mild'],['jump','lump','bump'],
  ['ship','chip','sip'],['shop','chop','hop'],['thin','tin','chin'],['ring','rang','rug'],['duck','dock','luck'],['fish','fist','dish'],['moth','mop','most'],
  ['rain','ran','ruin'],['feet','fat','fit'],['night','nut','neat'],['boat','bat','beat'],['moon','man','mean'],['book','back','beak'],['car','cat','cow'],
  ['fork','fox','fort'],['burn','barn','born'],['cow','car','coin'],['coin','corn','cone'],['hair','here','hire'],['boy','bay','buy'],['cloud','clod','cold'],
  ['pie','pay','paw'],['team','tame','time'],['bird','bud','bard'],['blue','blow','blur'],['claw','clay','clue'],['cake','cook','kick'],['bike','book','bake'],
  ['home','hum','ham'],['cube','cub','cab'],['new','now','knee'],['toe','tie','tea'],['when','win','hen'],['shark','sharp','shirt'],['queen','quiet','green'],
  ['sheep','shop','ship'],['chair','cheer','chain'],['light','late','lot'],['snow','snail','sun'],['tooth','teeth','tough']
];
const TRICKY = ['the','said','was','they','one','my','you','your','here','there','come','some','do','today','of','says','are','were','where','love','friend','school','put','push','pull','full','house','our','once','ask','he','she','we','me','be','no','go','so','by','has','is','his','to','I'];
const SOUNDS = [ // word, start, middle, end
  ['ship','sh','i','p'],['chip','ch','i','p'],['thin','th','i','n'],['ring','r','i','ng'],['fish','f','i','sh'],['duck','d','u','ck'],['moth','m','o','th'],
  ['rain','r','ai','n'],['feet','f','ee','t'],['night','n','igh','t'],['boat','b','oa','t'],['moon','m','oo','n'],['fork','f','or','k'],['burn','b','ur','n'],
  ['town','t','ow','n'],['coin','c','oi','n'],['shark','sh','ar','k'],['chain','ch','ai','n'],['sheep','sh','ee','p'],['light','l','igh','t'],['road','r','oa','d'],
  ['soon','s','oo','n'],['church','ch','ur','ch'],['cheek','ch','ee','k'],['thing','th','i','ng'],['shed','sh','e','d'],['chop','ch','o','p'],['king','k','i','ng'],
  ['torch','t','or','ch'],['cart','c','ar','t'],['boil','b','oi','l'],['down','d','ow','n'],['wish','w','i','sh'],['bath','b','a','th']
];
const STARTS = ['sh','ch','th','wh','s','c','t','b','f','r','m','d','n','l'], MIDS = ['ai','ee','igh','oa','oo','ar','or','ur','ow','oi','i','a','o','u','e'], ENDS = ['sh','ch','th','ng','ck','t','p','n','d','k','l'];
const RHYME = [['cat','hat',['dog','sun']],['pig','wig',['pen','cup']],['sun','bun',['cap','leg']],['bed','red',['fox','bag']],['cake','lake',['coat','bin']],['star','car',['moon','fish']],['night','light',['day','hat']],['bee','tree',['bat','jug']],['boat','coat',['bike','ten']],['mouse','house',['cow','frog']],['snail','tail',['book','pin']],['ring','king',['rock','hen']]];
const SENT = [['A fish can swim.',1],['The sun is hot.',1],['A bird has wings.',1],['Ice is cold.',1],['A cow says moo.',1],['Snow is white.',1],['A bee can buzz.',1],['We eat soup with a spoon.',1],['A clock tells the time.',1],['A duck can quack.',1],
  ['A dog can fly.',0],['The moon is a cake.',0],['A pig can read a book.',0],['Fish live in trees.',0],['A cat has six legs.',0],['We sleep in the bath.',0],['A car can swim.',0],['Ice is hot.',0],['A sheep says quack.',0],['A frog can drive a bus.',0]];
const GRAM = [
  ['Which one is written correctly?', ['My cat is black.', 'my cat is black', 'My cat is black', 'my cat is black.'], 'A sentence starts with a capital letter and ends with a full stop.'],
  ['Which one is written correctly?', ['Can you see me?', 'can you see me', 'Can you see me.', 'can you see me?'], 'It starts with a capital letter, and a question ends with a question mark.'],
  ['Which name is written correctly?', ['Poppy', 'poppy', 'pOppy'], 'Names always start with a capital letter.'],
  ['Which one is written correctly?', ['I like cake.', 'i like cake.', 'I like cake', 'i like cake'], 'The word I is always a capital letter.'],
  ['One fox, two …', ['foxes', 'foxs', 'foxies'], 'For words ending in x, add es: foxes.'],
  ['One cat, two …', ['cats', 'cates', 'caties'], 'Just add s: cats.'],
  ['One dish, two …', ['dishes', 'dishs', 'dishies'], 'Words ending in sh add es: dishes.'],
  ['One bus, two …', ['buses', 'buss', 'busies'], 'Words ending in s add es: buses.'],
  ['When you are not happy, you are …', ['unhappy', 'nothappy', 'dishappy'], 'Un at the start means not: unhappy.'],
  ['Jump + ing makes …', ['jumping', 'jumpping', 'jumpeng'], 'Just add ing: jumping.'],
  ['Yesterday I … to the park.', ['walked', 'walk', 'walking'], 'It happened yesterday, so we add ed: walked.'],
  ['Which word joins the sentence? I have a cat … a dog.', ['and', 'the', 'is'], '"and" joins words together.']
];
const ALIENW = ['vap','fip','ulf','ib','chom','thazz','zort','steck','blan','tord','gled','quan','shug','nurp','koob','zeet','vaib','fowd','koit','starn','plurk','gruck','spron','yerl','barg','teg','dop','jix','mub','chig','whep','thrue','splog','dreep','floob','snarp','yoit','glorp','frim','bluk'];
const READSENT = ['The cat sat on a mat.','I can see a big red bus.','The sheep is in the green field.','My dog likes to dig in the mud.','We had fish and chips for tea.','Can you jump up and down?','The duck swam to the pond.','Look at the moon at night.','I like to play in the rain.','The frog sat on a rock.'];

/* ---------- generators ---------- */
const NUMW = n => String(n);
const MATHS = {
  count(r) { const n = r.i(6, 20), k = r.pick(['heart', 'star', 'dot']); const nm = k === 'heart' ? 'hearts' : k === 'star' ? 'stars' : 'spots';
    return mc(r, 'count', `How many ${nm} can you count?`, `How many ${nm}?${dots(n, k)}`, n, [n + 1, n - 1, n + 2, n - 2], `There are ${n}. Rows of five make counting quicker.`, { sort: true }); },
  order(r) { const n = r.i(11, 99); const after = r.f() < .6; const c = after ? n + 1 : n - 1;
    return mc(r, 'order', `What number comes ${after ? 'after' : 'before'} ${n}?`, `What comes <b>${after ? 'after' : 'before'}</b> <span class="bign">${n}</span>?`, c, [after ? n - 1 : n + 1, after ? n + 10 : n - 10, c + 2], `${after ? 'One more' : 'One less'} than ${n} is ${c}.`, { sort: true }); },
  skip(r) { const st = r.pick([2, 5, 10, 10, 5, 2]); const up = r.f() < .75; let start = up ? st * r.i(0, 5) : st * r.i(6, 10); if (!up && st === 2) start = r.i(7, 10) * 2;
    const s = [0, 1, 2, 3].map(k => up ? start + k * st : start - k * st), nx = up ? start + 4 * st : start - 4 * st;
    return mc(r, 'skip', `What comes next? ${s.join(', ')}…`, `What comes next?<div class="seq">${s.join(', ')}, <b>?</b></div>`, nx, [nx + 1, up ? nx + st : nx - st, nx - 1], `It goes ${up ? 'up' : 'down'} in ${st}s, so the next one is ${nx}.`, { sort: true }); },
  bonds(r) { const tot = r.f() < .7 ? 10 : 20; const a = tot === 10 ? r.i(1, 9) : r.i(4, 16); const b = tot - a;
    return mc(r, 'bonds', `${a} and what make ${tot}?`, `<span class="bign">${a} + ? = ${tot}</span>${tot === 10 ? tenFrame(a) : ''}`, b, [b + 1, b - 1, b + 2, tot === 10 ? 10 : 20], `${a} and ${b} make ${tot}.`, { sort: true }); },
  add(r) { const a = r.i(2, 12), b = r.i(2, Math.min(9, 20 - a)); return mc(r, 'addsub', `What is ${a} add ${b}?`, `<span class="bign">${a} + ${b} = ?</span>`, a + b, [a + b + 1, a + b - 1, a + b + 2, a + b + 10], `Start at ${a} and count on ${b}: ${a + b}.`, { sort: true }); },
  sub(r) { const a = r.i(8, 20), b = r.i(2, Math.min(9, a - 1)); return mc(r, 'addsub', `What is ${a} take away ${b}?`, `<span class="bign">${a} − ${b} = ?</span>`, a - b, [a - b + 1, a - b - 1, a + b, a - b + 2], `Start at ${a} and count back ${b}: ${a - b}.`, { sort: true }); },
  compare(r) { let a = r.i(11, 99), b = r.i(11, 99); if (a === b) b = a + 9; const big = r.f() < .7; const c = big ? Math.max(a, b) : Math.min(a, b);
    return mc(r, 'compare', `Which number is ${big ? 'bigger' : 'smaller'}?`, `Which is <b>${big ? 'bigger' : 'smaller'}</b>?`, c, [big ? Math.min(a, b) : Math.max(a, b)], `Look at the tens first. ${c} is ${big ? 'bigger' : 'smaller'}.`, { n: 2 }); },
  double(r) { if (r.f() < .55) { const n = r.i(1, 10); return mc(r, 'double', `What is double ${n}?`, `Double <span class="bign">${n}</span> is…`, 2 * n, [2 * n + 1, 2 * n - 1, n + 2], `Double means two lots: ${n} + ${n} = ${2 * n}.`, { sort: true }); }
    const n = r.i(1, 10) * 2; return mc(r, 'double', `What is half of ${n}?`, `Half of <span class="bign">${n}</span> is…`, n / 2, [n / 2 + 1, n / 2 - 1, n], `Half means two equal parts: ${n} shared into two is ${n / 2} each.`, { sort: true }); },
  tens(r) { const n = r.i(21, 99), t = Math.floor(n / 10); return mc(r, 'tens', `How many tens are in ${n}?`, `How many <b>tens</b> are in <span class="bign">${n}</span>?`, t, [n % 10, t + 1, t - 1].filter(x => x >= 0), `${n} is ${t} tens and ${n % 10} ones.`, { sort: true }); },
  shape(r) { const set = r.f() < .6 ? ['circle', 'square', 'triangle', 'rectangle', 'star'] : ['cube', 'sphere', 'cone', 'cylinder']; const k = r.pick(set);
    const q = mc(r, 'shape', `Tap the ${k}.`, `Tap the <b>${k}</b>`, k, r.shuffle(set), `That is a ${k}.`); q.opts = q.opts; q.shapes = true; return q; },
  time(r) { const h = r.i(1, 12), half = r.f() < .4; const lab = (hh, hf) => hf ? `half past ${hh}` : `${hh} o’clock`; const oth = h % 12 + 1;
    return mc(r, 'time', `What time does the clock show?`, `What time is it?${clock(h, half)}`, lab(h, half), [lab(h, !half), lab(oth, half), lab(half ? oth : h === 6 ? 12 : 6, false)], half ? `The long hand points to 6, so it is half past ${h}.` : `The long hand points to 12, so it is ${h} o’clock.`); },
  money(r) { const c = r.shuffle([1, 2, 5, 10, 20, 50]).slice(0, 3); const big = Math.max(...c);
    const q = mc(r, 'money', `Which coin is worth the most?`, `Which coin is worth the <b>most</b>?`, big + 'p', c.map(x => x + 'p'), `${big}p is worth the most.`); q.coins = true; return q; },
  story(r) { const t = r.i(0, 3); const nm = r.pick(['Poppy', 'Ruby', 'Bunny', 'Capy']);
    if (t === 0) { const a = r.i(3, 9), b = r.i(2, 8); return mc(r, 'story', `${nm} has ${a} sweets. She gets ${b} more. How many sweets now?`, `${nm} has <b>${a}</b> sweets. She gets <b>${b}</b> more. How many now?`, a + b, [a + b + 1, a + b - 1, a + b + 2], `${a} + ${b} = ${a + b}.`, { sort: true }); }
    if (t === 1) { const a = r.i(8, 15), b = r.i(2, 6); return mc(r, 'story', `There are ${a} ducks on the pond. ${b} fly away. How many are left?`, `There are <b>${a}</b> ducks. <b>${b}</b> fly away. How many are left?`, a - b, [a - b + 1, a - b - 1, a + b], `${a} − ${b} = ${a - b}.`, { sort: true }); }
    if (t === 2) { const a = r.i(2, 5); return mc(r, 'story', `${a} bunnies each have 2 ears. How many ears altogether?`, `<b>${a}</b> bunnies each have <b>2</b> ears. How many ears?`, a * 2, [a * 2 + 1, a + 2, a * 2 - 1], `Count in 2s: ${Array.from({ length: a }, (_, i) => (i + 1) * 2).join(', ')}.`, { sort: true }); }
    const a = r.i(2, 6) * 2; return mc(r, 'story', `${a} strawberries are shared equally between 2 friends. How many each?`, `<b>${a}</b> strawberries are shared between <b>2</b> friends. How many each?`, a / 2, [a / 2 + 1, a, a / 2 - 1], `Half of ${a} is ${a / 2}.`, { sort: true }); }
};
const READ = {
  hear(r) { const [t, a, b] = r.pick(HEAR); return mc(r, 'words', `Tap the word ${t}.`, `Tap the word you hear`, W(t), [W(a), W(b)], `The word is ${t}.`, { word: t, hearBtn: t }); },
  sound(r) { const [w, s, m, e] = r.pick(SOUNDS); const k = r.pick(['start', 'middle', 'end']); const ans = k === 'start' ? s : k === 'middle' ? m : e; const pool = k === 'start' ? STARTS : k === 'middle' ? MIDS.filter(x => x !== 'oo' || ans !== 'oo') : ENDS;
    const wr = r.shuffle(pool.filter(x => x !== ans && !w.includes(x))).slice(0, 2);
    return mc(r, 'sounds', `What sound can you hear ${k === 'middle' ? 'in the middle' : 'at the ' + k} of ${w}?`, `Which sound is at the <b>${k}</b> of the word?`, W(ans), wr.map(W), `${w}: ${[s, m, e].join(' – ')}. The ${k} sound is ${ans}.`, { hearBtn: w }); },
  tricky(r) { const t = r.pick(TRICKY); const ws = r.shuffle(TRICKY.filter(x => x !== t && x.length >= Math.min(2, t.length))).slice(0, 2); return mc(r, 'tricky', `Tap the word ${t === 'I' ? 'I, as in I am' : t}.`, `Tap the tricky word you hear`, W(t), ws.map(W), `The word is ${t}. Tricky words can’t all be sounded out, so we learn them by sight.`, { hearBtn: t === 'I' ? 'I' : t }); },
  rhyme(r) { const [w, a, ws] = r.pick(RHYME); return mc(r, 'rhyme', `Which word rhymes with ${w}?`, `Which word rhymes with <b>${w}</b>?`, W(a), ws.map(W), `${w} and ${a} rhyme — they end with the same sound.`, { hearBtn: w }); },
  sentence(r) { const [s, t] = r.pick(SENT); return mc(r, 'reading', `Read the sentence by yourself. Is it true, or is it silly?`, `Read it yourself. True or silly?<div class="sent">${s}</div>`, t ? 'True' : 'Silly', [t ? 'Silly' : 'True'], `${s} That is ${t ? 'true' : 'silly'}!`, { n: 2, tf: true }); },
  gram(r) { const g = r.pick(GRAM); return mc(r, 'writing', g[0], g[0], g[1][0], g[1].slice(1), g[2], { textOpts: true }); }
};
const RIDDLES = [
  ['I am yellow and long. Monkeys love to eat me. What am I?', ['banana', 'apple', 'carrot']], ['I say moo and give you milk. What am I?', ['cow', 'sheep', 'duck']],
  ['I have a trunk and big ears. What am I?', ['elephant', 'mouse', 'lion']], ['I am cold and white and fall from the sky in winter. What am I?', ['snow', 'rain', 'sun']],
  ['You wear me on your feet. What am I?', ['shoes', 'hat', 'gloves']], ['I have stripes and live in the jungle. Roar! What am I?', ['tiger', 'zebra', 'bear']],
  ['I am round and you kick me. What am I?', ['ball', 'book', 'spoon']], ['I hop and I have long ears. What am I?', ['rabbit', 'snake', 'fish']],
  ['What comes next? red, blue, red, blue, …', ['red', 'blue', 'green']], ['What comes next? cat, dog, cat, dog, …', ['cat', 'dog', 'fish']],
  ['Which one is not a fruit?', ['carrot', 'apple', 'pear']], ['Which one is not an animal?', ['chair', 'horse', 'goat']],
  ['Which one can fly?', ['bird', 'pig', 'fish']], ['Which one lives in the sea?', ['whale', 'squirrel', 'camel']],
  ['I have hands but I can’t clap. I tell you the time. What am I?', ['clock', 'glove', 'tree']], ['You sleep in me at night. What am I?', ['bed', 'bath', 'car']],
  ['I am a baby cat. What am I?', ['kitten', 'puppy', 'lamb']], ['I am a baby dog. What am I?', ['puppy', 'kitten', 'calf']],
  ['I am a baby sheep. What am I?', ['lamb', 'chick', 'foal']], ['I am hot and bright and shine in the day. What am I?', ['sun', 'moon', 'star']],
  ['Which is bigger, a mouse or an elephant?', ['elephant', 'mouse']], ['Which is heavier, a feather or a brick?', ['brick', 'feather']],
  ['What do bees make?', ['honey', 'milk', 'bread']], ['I have eight legs and spin a web. What am I?', ['spider', 'ant', 'worm']]
].map((x, i) => ({ id: 'r' + i, q: x[0], opts: x[1] }));

const TOPICS = { count: 'Counting', order: 'Number order', skip: 'Counting in 2s, 5s, 10s', bonds: 'Number bonds', addsub: 'Adding & taking away', compare: 'Bigger & smaller', double: 'Doubles & halves', tens: 'Tens & ones', shape: 'Shapes', time: 'Telling the time', money: 'Coins', story: 'Number stories',
  words: 'Reading words', sounds: 'Phonics sounds', tricky: 'Tricky words', rhyme: 'Rhyming', reading: 'Reading sentences', writing: 'Capitals, full stops & word endings', readaloud: 'Reading aloud (with a grown-up)', alien: 'Alien words (with a grown-up)' };
const MATH_KEYS = Object.keys(MATHS), READ_KEYS = Object.keys(READ);
const RTOPIC = { hear: 'words', sound: 'sounds', tricky: 'tricky', rhyme: 'rhyme', sentence: 'reading', gram: 'writing' }, MTOPIC = { count: 'count', order: 'order', skip: 'skip', bonds: 'bonds', add: 'addsub', sub: 'addsub', compare: 'compare', double: 'double', tens: 'tens', shape: 'shape', time: 'time', money: 'money', story: 'story' };
const READ_W = { hear: 1.4, sound: 1.6, tricky: 1.2, rhyme: .7, sentence: 1, gram: .8 };
function w(stats, topic, base) { const s = stats && stats[topic]; const acc = s && s.t >= 3 ? s.c / s.t : .75; return (base || 1) * (1 + 2 * (1 - acc)); }
function wpick(r, keys, wf) { const tot = keys.reduce((a, k) => a + wf(k), 0); let x = r.f() * tot; for (const k of keys) { x -= wf(k); if (x <= 0) return k; } return keys[keys.length - 1]; }

function daily(dateStr, opts) {
  opts = opts || {}; const stats = opts.stats || {}; const r = rng('little|' + dateStr);
  const ms = []; let mk = MATH_KEYS.slice(); for (let i = 0; i < 4; i++) { const k = wpick(r, mk, kk => w(stats, MTOPIC[kk])); mk = mk.filter(x => x !== k && !(k === 'add' && x === 'sub') && !(k === 'sub' && x === 'add')); ms.push(MATHS[k](r)); }
  const rs = [], seen = {}; let rk = READ_KEYS.slice(); for (let i = 0; i < 4; i++) { const k = wpick(r, rk, kk => w(stats, RTOPIC[kk], READ_W[kk])); seen[k] = (seen[k] || 0) + 1; if (seen[k] >= (k === 'sound' ? 2 : 1)) rk = rk.filter(x => x !== k); rs.push(READ[k](r)); }
  const qs = []; for (let i = 0; i < 4; i++) { qs.push(rs[i]); qs.push(ms[i]); }
  const used = new Set(opts.usedRiddles || []); const rc = RIDDLES.filter(x => !used.has(x.id)); const rd = r.pick(rc.length ? rc : RIDDLES); const ro = r.shuffle(rd.opts);
  const riddle = { id: rd.id, kind: 'mc', topic: 'riddle', say: `${rd.q} Is it ${ro.slice(0, -1).join(', ')} or ${ro[ro.length - 1]}?`, show: rd.q, opts: ro.map(W), a: ro.indexOf(rd.opts[0]), ex: `It’s ${rd.opts[0]}!` };
  const ga = [ // grown-up read-aloud cards
    { kind: 'aloud', topic: 'readaloud', say: 'Read this word out loud to your grown-up.', show: `Read this word out loud`, big: r.pick(HEAR.flat().filter(x => x.length >= 4)) },
    { kind: 'aloud', topic: 'alien', say: 'This is an alien word. It is not a real word. Sound it out and read it to your grown-up.', show: `${ALIEN}<div>Read the alien word</div>`, big: r.pick(ALIENW) },
    { kind: 'aloud', topic: 'readaloud', say: 'Read this sentence out loud to your grown-up.', show: `Read the sentence out loud`, big: r.pick(READSENT), sentence: true }
  ];
  const dow = new Date(dateStr + 'T12:00:00Z').getUTCDay();
  const sprint = ['bonds20', 'bonds10', 'add10', 'doubles', 'bonds10', 'add10', 'tens'][dow];
  return { date: dateStr, qs, riddle, grown: ga, sprint };
}
const SPRINT_NAME = { bonds10: 'Number bonds to 10', bonds20: 'Number bonds to 20', add10: 'Adding to 10', doubles: 'Doubles', tens: 'Counting in tens' };
function sprintQ(r, kind) {
  let q, a;
  if (kind === 'bonds10') { const x = r.i(0, 10); q = `${x} + ? = 10`; a = 10 - x; }
  else if (kind === 'bonds20') { const x = r.i(2, 18); q = `${x} + ? = 20`; a = 20 - x; }
  else if (kind === 'add10') { const x = r.i(1, 9), y = r.i(1, 10 - x); q = `${x} + ${y}`; a = x + y; }
  else if (kind === 'doubles') { const x = r.i(1, 10); q = `double ${x}`; a = 2 * x; }
  else { const x = r.i(1, 9); if (r.f() < .5) { q = `${x * 10} + 10`; a = x * 10 + 10; } else { q = `${x * 10 + 10} − 10`; a = x * 10; } }
  const sp = spread(r, a, [], 4, kind === 'tens' ? 10 : 1);
  return { q, a, opts: sp.opts.map(Number) };

}
const FB = { rng, daily, sprintQ, SPRINT_NAME, TOPICS, MATHS, READ, RIDDLES, MATH_TOPICS: Object.values(MTOPIC), shapeSVG, HEAR, SOUNDS, TRICKY };
G.FB = FB; if (typeof module !== 'undefined') module.exports = FB;
})(typeof globalThis !== 'undefined' ? globalThis : this);
