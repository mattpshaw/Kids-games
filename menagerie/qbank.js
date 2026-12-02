/* Question bank + generators for a Year 4 (KS2) daily session.
   Pure functions: no DOM. Exposes QB on globalThis (and module.exports for tests). */
(function (G) {
'use strict';

/* ---------- seeded random ---------- */
function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
function mulberry(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rng(seed) { const r = mulberry(hashStr(String(seed))); return {
  f: r,
  i: (a, b) => a + Math.floor(r() * (b - a + 1)),
  pick: arr => arr[Math.floor(r() * arr.length)],
  shuffle: arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
}; }

/* ---------- helpers ---------- */
const fmt = n => n.toLocaleString('en-GB');
const F = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const money = p => '£' + (p / 100).toFixed(2);
function mc(r, topic, q, correct, wrongs, ex, extra) {
  const uniq = []; for (const w of wrongs) if (w !== correct && !uniq.includes(w)) uniq.push(w);
  const opts = r.shuffle([correct].concat(uniq.slice(0, 3)));
  return Object.assign({ kind: 'mc', topic, q, opts, a: opts.indexOf(correct), ex }, extra || {});
}
const num = (topic, q, a, ex, extra) => Object.assign({ kind: 'num', topic, q, a: String(a), ex }, extra || {});
function roman(n) { const m = [[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let s = ''; for (const [v, l] of m) while (n >= v) { s += l; n -= v; } return s; }
function gridSVG(w, h) {
  const c = 22, W = w * c, H = h * c; let s = `<svg class="qsvg" viewBox="-2 -2 ${W + 4} ${H + 4}" width="${W + 4}" height="${H + 4}" role="img" aria-label="${w} by ${h} rectangle of squares">`;
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) s += `<rect x="${x * c}" y="${y * c}" width="${c}" height="${c}" style="fill:var(--q-fill);stroke:var(--q-line)" stroke-width="1.5"/>`;
  return s + '</svg>';
}

/* ---------- maths generators (Year 4) ---------- */
const MATHS = {
  place(r) {
    const ds = r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0, 4); const n = ds[0]*1000 + ds[1]*100 + ds[2]*10 + ds[3];
    const k = r.i(0, 3); const d = ds[3 - k]; const v = d * Math.pow(10, k);
    if (r.f() < .5) return num('place', `What is the value of the <b>${d}</b> in <b>${fmt(n)}</b>?`, v, `The ${d} is in the ${['ones','tens','hundreds','thousands'][k]} column, so it is worth ${fmt(v)}.`);
    const step = r.pick([10, 100, 1000]); const more = r.f() < .5; const base = r.i(1100, 8900);
    return num('place', `What is <b>${fmt(step)} ${more ? 'more' : 'less'}</b> than <b>${fmt(base)}</b>?`, more ? base + step : base - step, `Only the ${step === 10 ? 'tens' : step === 100 ? 'hundreds' : 'thousands'} digit changes: ${fmt(base)} ${more ? '+' : '−'} ${fmt(step)} = ${fmt(more ? base + step : base - step)}.`);
  },
  addsub(r) {
    if (r.f() < .5) { const a = r.i(1200, 5899), b = r.i(1100, 3999); return num('addsub', `${fmt(a)} + ${fmt(b)} = ?`, a + b, `Add the columns from the right (ones first) and carry when a column makes 10 or more. Answer: ${fmt(a + b)}.`); }
    const a = r.i(3000, 9800), b = r.i(1100, a - 600); return num('addsub', `${fmt(a)} − ${fmt(b)} = ?`, a - b, `Subtract column by column from the ones, exchanging from the next column when the top digit is smaller. Answer: ${fmt(a - b)}.`);
  },
  mult(r) {
    const t = r.f();
    if (t < .35) { const a = r.i(3, 12), b = r.i(3, 12); return num('mult', `${a} × ${b} = ?`, a * b, `${a} × ${b} = ${a * b}.`); }
    if (t < .6) { const a = r.i(3, 12), b = r.i(3, 12); return num('mult', `? × ${b} = ${a * b}`, a, `${a * b} ÷ ${b} = ${a}, so the missing number is ${a}.`); }
    if (t < .85) { const a = r.i(13, 98), b = r.i(3, 9); return num('mult', `${a} × ${b} = ?`, a * b, `Split it: ${Math.floor(a / 10) * 10} × ${b} = ${Math.floor(a / 10) * 10 * b} and ${a % 10} × ${b} = ${(a % 10) * b}. Add them: ${a * b}.`); }
    const a = r.i(102, 340), b = r.i(2, 6); return num('mult', `${a} × ${b} = ?`, a * b, `Multiply hundreds, tens and ones separately then add: ${a} × ${b} = ${a * b}.`);
  },
  div(r) {
    if (r.f() < .55) { const b = r.i(3, 12), q = r.i(3, 12); return num('div', `${b * q} ÷ ${b} = ?`, q, `Think: what times ${b} makes ${b * q}? ${q} × ${b} = ${b * q}.`); }
    const b = r.i(3, 8), q = r.i(13, 42); const thing = r.pick(['crickets', 'shrimp', 'stickers', 'pencils', 'marbles']);
    return num('div', `${b * q} ${thing} are shared equally into ${b} groups. How many in each group?`, q, `${b * q} ÷ ${b} = ${q}.`);
  },
  frac(r) {
    const t = r.f();
    if (t < .4) { const d = r.pick([2, 3, 4, 5, 6, 8, 10]); const n = r.i(1, d - 1); const w = d * r.i(2, 10); return num('frac', `What is ${F(n, d)} of ${w}?`, w / d * n, `Divide by the bottom number, multiply by the top: ${w} ÷ ${d} = ${w / d}, then × ${n} = ${w / d * n}.`); }
    if (t < .75) { const d = r.pick([5, 6, 7, 8, 9, 10, 12]); const a = r.i(1, d - 2), b = r.i(1, d - a - 1); const add = r.f() < .5;
      return add ? num('frac', `${F(a, d)} + ${F(b, d)} = ?<div class="hint">Type it as a fraction, e.g. 3/8</div>`, `${a + b}/${d}`, `Same denominator, so add the numerators: ${a} + ${b} = ${a + b}. Answer: ${a + b}/${d}.`, { frac: true })
                 : num('frac', `${F(a + b, d)} − ${F(b, d)} = ?<div class="hint">Type it as a fraction, e.g. 3/8</div>`, `${a}/${d}`, `Same denominator, so subtract the numerators: ${a + b} − ${b} = ${a}. Answer: ${a}/${d}.`, { frac: true }); }
    const [n, d] = r.pick([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [1, 4]]); const k = r.i(2, 4);
    return mc(r, 'frac', `Which fraction is equivalent to ${F(n, d)}?`, F(n * k, d * k), [F(n + 1, d + 1), F(n * k, d), F(n, d * k), F(n + k, d + k)], `Multiply the top and bottom by the same number (${k}): ${n}×${k} = ${n * k}, ${d}×${k} = ${d * k}.`);
  },
  dec(r) {
    const t = r.f();
    if (t < .35) { const by = r.pick([10, 100]); const n = r.i(2, 99); const v = n / by; return num('dec', `${n} ÷ ${by} = ?`, +v.toFixed(2), `Dividing by ${by} moves each digit ${by === 10 ? 'one place' : 'two places'} to the right: ${n} ÷ ${by} = ${+v.toFixed(2)}.`); }
    if (t < .6) { const [f, d] = r.pick([[[1, 4], '0.25'], [[1, 2], '0.5'], [[3, 4], '0.75'], [[7, 10], '0.7'], [[3, 10], '0.3'], [[9, 100], '0.09'], [[45, 100], '0.45']]);
      return mc(r, 'dec', `Which decimal is the same as ${F(f[0], f[1])}?`, d, ['0.' + f[0] + f[1], (f[0] / 10).toString(), '0.' + f[1], '0.04', '0.5', '0.25', '0.75'].filter(x => x !== d), `${F(f[0], f[1])} = ${d}.`); }
    if (t < .8) { const a = r.i(1, 9), b = r.i(0, 9), c = r.i(1, 9); const place = r.f() < .5 ? 'tenths' : 'hundredths'; const n = `${a}.${b}${c}`;
      return num('dec', `In <b>${n}</b>, which digit is in the <b>${place}</b> place?`, place === 'tenths' ? b : c, `After the decimal point the first digit is tenths and the second is hundredths. In ${n} the ${place} digit is ${place === 'tenths' ? b : c}.`); }
    const w = r.i(1, 9); const ps = new Set(); while (ps.size < 4) ps.add(r.i(10, 99));
    const vals = [...ps].map(p => `${w}.${p}`); const big = vals.reduce((m, v) => (+v > +m ? v : m));
    return mc(r, 'dec', `Which number is the <b>biggest</b>?`, big, vals.filter(v => v !== big), `Same whole number, so compare the tenths first, then the hundredths. ${big} is biggest.`);
  },
  round(r) {
    if (r.f() < .7) { const n = r.i(1001, 9989); const to = r.pick([10, 100, 1000]); const v = Math.round(n / to) * to;
      return num('round', `Round <b>${fmt(n)}</b> to the nearest <b>${fmt(to)}</b>.`, v, `Look at the digit to the right of the ${to === 10 ? 'tens' : to === 100 ? 'hundreds' : 'thousands'}: 5 or more rounds up, 4 or less rounds down. Answer: ${fmt(v)}.`); }
    const a = r.i(600, 980), b = r.i(110, 490); const est = Math.round(a / 100) * 100 - Math.round(b / 100) * 100;
    return mc(r, 'round', `Estimate: <b>${a} − ${b}</b> is about…`, String(est), [String(est + 100), String(est - 100), String(est + 200)], `Round each to the nearest 100: ${Math.round(a / 100) * 100} − ${Math.round(b / 100) * 100} = ${est}.`);
  },
  roman(r) {
    const n = r.i(4, 100);
    if (r.f() < .5) return num('roman', `What number is <b>${roman(n)}</b>?`, n, `I=1, V=5, X=10, L=50, C=100. A smaller numeral before a bigger one is taken away. ${roman(n)} = ${n}.`);
    return mc(r, 'roman', `How is <b>${n}</b> written in Roman numerals?`, roman(n), [roman(n + 1), roman(Math.max(1, n - 1)), roman(n + 10 > 100 ? n - 10 : n + 10), roman(n + 5 > 100 ? n - 5 : n + 5)], `${n} = ${roman(n)}.`);
  },
  neg(r) {
    if (r.f() < .5) { const s = r.i(1, 8), f = s + r.i(2, 9); return num('neg', `The temperature is <b>${s}°C</b>. It falls by <b>${f}°C</b>. What is the temperature now?<div class="hint">Use the − key for minus numbers.</div>`, s - f, `Count back from ${s}: past 0 into the minus numbers. ${s} − ${f} = ${s - f}°C.`); }
    const st = r.i(2, 3), start = r.i(4, 9); const seq = [0, 1, 2, 3].map(k => start - k * st);
    return num('neg', `What comes next? <b>${seq.join(', ')}, …</b><div class="hint">Use the − key for minus numbers.</div>`, start - 4 * st, `It goes down by ${st} each time: ${seq[3]} − ${st} = ${start - 4 * st}.`);
  },
  time(r) {
    const t = r.f();
    if (t < .3) { const h = r.i(1, 11), m = r.pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]); const mm = String(m).padStart(2, '0');
      return mc(r, 'time', `Which is <b>${h}:${mm} pm</b> in 24-hour time?`, `${h + 12}:${mm}`, [`${String(h).padStart(2, '0')}:${mm}`, `${h + 10}:${mm}`, `${h + 12}:${String(60 - m).padStart(2, '0')}`], `For pm times add 12 to the hours: ${h} + 12 = ${h + 12}, so ${h + 12}:${mm}.`); }
    if (t < .6) { const h = r.i(1, 3), m = r.i(5, 55); return num('time', `How many minutes are in <b>${h} hour${h > 1 ? 's' : ''} ${m} minutes</b>?`, h * 60 + m, `${h} × 60 = ${h * 60}, plus ${m} = ${h * 60 + m} minutes.`); }
    if (t < .8) { const k = r.pick([['seconds', 'minutes', 60, r.i(2, 6)], ['days', 'weeks', 7, r.i(2, 9)], ['months', 'years', 12, r.i(2, 5)], ['minutes', 'hours', 60, r.i(2, 5)]]);
      return num('time', `How many <b>${k[0]}</b> are in <b>${k[3]} ${k[1]}</b>?`, k[2] * k[3], `There are ${k[2]} ${k[0]} in one of the ${k[1]}, so ${k[3]} × ${k[2]} = ${k[2] * k[3]}.`); }
    const sh = r.i(1, 5), sm = r.pick([0, 15, 30, 45]), dh = r.i(1, 2), dm = r.pick([15, 20, 30, 40, 45]);
    let em = sm + dm, eh = sh + dh; if (em >= 60) { em -= 60; eh++; }
    const show = (h, m) => `${h}:${String(m).padStart(2, '0')} pm`;
    return mc(r, 'time', `A film starts at <b>${show(sh, sm)}</b> and lasts <b>${dh} hour${dh > 1 ? 's' : ''} ${dm} minutes</b>. When does it end?`, show(eh, em), [show(eh + 1, em), show(eh, (em + 30) % 60), show(eh - 1 < 1 ? eh + 2 : eh - 1, em)], `Add the hours, then the minutes: ${show(sh, sm)} + ${dh} h = ${show(sh + dh, sm)}, + ${dm} min = ${show(eh, em)}.`);
  },
  measure(r) {
    const c = r.pick([['km', 'm', 1000], ['kg', 'g', 1000], ['litres', 'ml', 1000], ['m', 'cm', 100], ['cm', 'mm', 10]]);
    if (r.f() < .6) { const v = r.f() < .5 ? r.i(2, 9) : r.i(11, 95) / 10; const a = Math.round(v * c[2]); return num('measure', `<b>${v} ${c[0]}</b> = how many <b>${c[1]}</b>?`, a, `1 ${c[0] === 'litres' ? 'litre' : c[0]} = ${c[2]} ${c[1]}, so multiply by ${c[2]}: ${v} × ${c[2]} = ${a}.`); }
    const v = r.i(2, 9); return num('measure', `<b>${fmt(v * c[2])} ${c[1]}</b> = how many <b>${c[0]}</b>?`, v, `Divide by ${c[2]}: ${fmt(v * c[2])} ÷ ${c[2]} = ${v}.`);
  },
  money(r) {
    if (r.f() < .5) { const note = r.pick([500, 1000, 2000]); const cost = r.i(110, note - 60); const ch = note - cost;
      return num('money', `Something costs <b>${money(cost)}</b>. You pay with a <b>${money(note)}</b> note. How much change, in pounds?<div class="hint">e.g. 6.85</div>`, (ch / 100).toFixed(2), `${money(note)} − ${money(cost)} = ${money(ch)}. Counting up from ${money(cost)} works well too.`, { money: true }); }
    const p = r.pick([35, 45, 60, 75, 80, 85, 120, 150]), n = r.i(3, 6);
    return num('money', `One tin of fish food costs <b>${p >= 100 ? money(p) : p + 'p'}</b>. How much do <b>${n}</b> tins cost, in pounds?<div class="hint">e.g. 2.40</div>`, (p * n / 100).toFixed(2), `${n} × ${p}p = ${p * n}p = ${money(p * n)}.`, { money: true });
  },
  area(r) {
    if (r.f() < .5) { const w = r.i(3, 8), h = r.i(2, 5); return num('area', `Each square is 1 cm². What is the <b>area</b> of this shape in cm²?${gridSVG(w, h)}`, w * h, `Count the squares, or multiply: ${h} rows of ${w} squares = ${h} × ${w} = ${w * h} cm².`); }
    const l = r.i(4, 15), w = r.i(2, l - 1); return num('area', `A rectangle is <b>${l} cm</b> long and <b>${w} cm</b> wide. What is its <b>perimeter</b> in cm?`, 2 * (l + w), `Perimeter is the distance all the way round: ${l} + ${w} + ${l} + ${w} = ${2 * (l + w)} cm.`);
  },
  shape(r) {
    const S = [
      ['A triangle with <b>all three sides the same length</b> is called…', 'equilateral', ['isosceles', 'scalene', 'right-angled'], 'Equilateral means equal sides — all three sides and angles are the same.'],
      ['A triangle with <b>exactly two sides the same length</b> is called…', 'isosceles', ['equilateral', 'scalene', 'right-angled'], 'Isosceles triangles have two equal sides.'],
      ['A triangle with <b>no sides the same length</b> is called…', 'scalene', ['isosceles', 'equilateral', 'regular'], 'Scalene triangles have all sides (and angles) different.'],
      ['An angle of <b>120°</b> is…', 'obtuse', ['acute', 'a right angle', 'reflex'], 'Obtuse angles are bigger than 90° but less than 180°.'],
      ['An angle of <b>35°</b> is…', 'acute', ['obtuse', 'a right angle', 'reflex'], 'Acute angles are less than 90°.'],
      ['An angle of exactly <b>90°</b> is…', 'a right angle', ['acute', 'obtuse', 'straight'], 'A right angle is exactly 90° — like the corner of a book.'],
      ['A quadrilateral with <b>only one pair</b> of parallel sides is a…', 'trapezium', ['rhombus', 'parallelogram', 'rectangle'], 'A trapezium has exactly one pair of parallel sides.'],
      ['A quadrilateral with <b>four equal sides</b> but no right angles is a…', 'rhombus', ['square', 'kite', 'trapezium'], 'A rhombus has four equal sides; a square also has right angles.'],
      ['A quadrilateral with <b>two pairs of equal sides next to each other</b> is a…', 'kite', ['rhombus', 'rectangle', 'trapezium'], 'A kite has two pairs of equal sides that are next to each other (adjacent).'],
      ['How many <b>faces</b> does a cube have?', '6', ['4', '8', '12'], 'A cube has 6 square faces (like a dice).'],
      ['How many <b>edges</b> does a cube have?', '12', ['6', '8', '10'], 'A cube has 12 edges — 4 on top, 4 on the bottom and 4 going up.'],
      ['How many <b>faces</b> does a square-based pyramid have?', '5', ['4', '6', '8'], '1 square base + 4 triangle faces = 5 faces.'],
      ['How many <b>lines of symmetry</b> does a square have?', '4', ['2', '1', '8'], 'A square has 4: up, across and both diagonals.'],
      ['How many <b>lines of symmetry</b> does a rectangle have?', '2', ['4', '1', '0'], 'A rectangle (that isn’t a square) has 2: up and across. The diagonals don’t work.'],
      ['How many <b>lines of symmetry</b> does an equilateral triangle have?', '3', ['1', '2', '0'], 'One from each corner to the middle of the opposite side: 3 lines.']
    ];
    const s = r.pick(S); return mc(r, 'shape', s[0], s[1], s[2], s[3]);
  },
  coord(r) {
    const x = r.i(1, 5), y = r.i(1, 5), dx = r.i(1, 4), dy = r.i(1, 3); const c = `(${x + dx}, ${y + dy})`;
    return mc(r, 'coord', `Point A is at <b>(${x}, ${y})</b>. It moves <b>${dx} right</b> and <b>${dy} up</b>. Where is it now?`, c, [`(${y + dy}, ${x + dx})`, `(${x + dy}, ${y + dx})`, `(${x + dx}, ${y})`, `(${x}, ${y + dy})`], `Right changes the first number (x): ${x} + ${dx} = ${x + dx}. Up changes the second (y): ${y} + ${dy} = ${y + dy}. So ${c}.`);
  },
  seq(r) {
    const st = r.pick([6, 7, 9, 25, 1000, 8, 50]); const up = r.f() < .65; const start = up ? st * r.i(1, 6) : st * r.i(8, 14);
    const s = [0, 1, 2, 3].map(k => up ? start + k * st : start - k * st); const ans = up ? start + 4 * st : start - 4 * st;
    return num('seq', `What comes next? <b>${s.map(fmt).join(', ')}, …</b>`, ans, `It ${up ? 'goes up' : 'goes down'} by ${fmt(st)} each time, so the next number is ${fmt(ans)}.`);
  },
  problem(r) {
    const t = r.i(0, 5);
    if (t === 0) { const a = r.i(4, 9), b = r.i(5, 9), c = r.i(5, a * b - 5); return num('problem', `A pet shop has <b>${a}</b> tanks with <b>${b}</b> neon tetras in each. <b>${c}</b> are sold. How many are left?`, a * b - c, `First ${a} × ${b} = ${a * b}, then ${a * b} − ${c} = ${a * b - c}.`); }
    if (t === 1) { const d = r.i(8, 14), x = r.i(3, 9); return num('problem', `A bearded dragon eats <b>${d}</b> crickets a day, and gets <b>${x}</b> extra as a treat on Sunday. How many crickets does it eat in one week?`, d * 7 + x, `${d} × 7 = ${d * 7}, plus ${x} = ${d * 7 + x}.`); }
    if (t === 2) { const b = r.pick([12, 16, 20, 24, 30]), k = r.i(2, 5); return num('problem', `A box holds <b>${b}</b> mealworms. How many mealworms are in <b>${k} and a half</b> boxes?`, b * k + b / 2, `${k} boxes = ${b * k}, half a box = ${b / 2}. Total ${b * k + b / 2}.`); }
    if (t === 3) { const ad = r.i(6, 12), ch = r.i(3, 6), na = r.i(1, 3), nc = r.i(2, 4); return num('problem', `Zoo tickets cost <b>£${ad}</b> for adults and <b>£${ch}</b> for children. How much, in pounds, for <b>${na}</b> adult${na > 1 ? 's' : ''} and <b>${nc}</b> children?`, na * ad + nc * ch, `Adults: ${na} × £${ad} = £${na * ad}. Children: ${nc} × £${ch} = £${nc * ch}. Total £${na * ad + nc * ch}.`); }
    if (t === 4) { const w = r.i(30, 60), n = r.i(4, 8), s = r.i(40, w * n - 30); return num('problem', `Mia saves <b>${w}p</b> a week for <b>${n}</b> weeks, then spends <b>${s}p</b>. How many pence are left?`, w * n - s, `${w} × ${n} = ${w * n}p saved, then ${w * n} − ${s} = ${w * n - s}p left.`); }
    const g = r.i(3, 6), each = r.i(12, 30); return num('problem', `<b>${g * each}</b> cherry shrimp are shared equally between <b>${g}</b> tanks. How many shrimp go in each tank?`, each, `${g * each} ÷ ${g} = ${each}.`);
  }
};

/* ---------- English bank ----------
   kinds: mc {opts:[correct first], ...}  tap {s, a:word}  gap {s, a:word-before-gap, mark}
   topics: punct, grammar, vocab, spell, comp */
const TAPQ = { det: 'Tap the <b>determiner</b>.', prep: 'Tap the <b>preposition</b>.', adv: 'Tap the <b>adverb</b>.', conj: 'Tap the <b>conjunction</b>.', cap: 'Tap the word that needs a <b>capital letter</b>.' };
const COMMA_ADV = 'This sentence starts with a fronted adverbial. <b>Tap where the comma goes.</b>';
const COMMA_LIST = 'One comma is missing from this list. <b>Tap where it goes.</b>';
const EN = [
  // punctuation — fronted adverbial commas
  ['p1','punct','gap',COMMA_ADV,'After school we went to the park.','school','A fronted adverbial (“After school”) is followed by a comma.'],
  ['p2','punct','gap',COMMA_ADV,'In the morning the birds sang loudly.','morning','“In the morning” tells us when, so a comma goes after it.'],
  ['p3','punct','gap',COMMA_ADV,'Without a sound the gecko crept forward.','sound','“Without a sound” is the fronted adverbial — comma after it.'],
  ['p4','punct','gap',COMMA_ADV,'Later that day Ella fed the fish.','day','“Later that day” tells us when — comma after it.'],
  ['p5','punct','gap',COMMA_ADV,'Under the rock a tiny shrimp was hiding.','rock','“Under the rock” tells us where — comma after it.'],
  ['p6','punct','gap',COMMA_ADV,'As quickly as she could Mia packed her bag.','could','“As quickly as she could” tells us how — comma after it.'],
  ['p7','punct','gap',COMMA_ADV,'Every Saturday we go swimming.','Saturday','“Every Saturday” tells us when — comma after it.'],
  ['p8','punct','gap',COMMA_ADV,'Before breakfast the chameleon changed colour.','breakfast','“Before breakfast” is the fronted adverbial — comma after it.'],
  ['p9','punct','gap',COMMA_ADV,'Far away in the jungle a frog croaked.','jungle','“Far away in the jungle” tells us where — comma after it.'],
  ['p10','punct','gap',COMMA_ADV,'Suddenly the lights went out.','Suddenly','Even a one-word fronted adverbial like “Suddenly” takes a comma.'],
  ['p11','punct','gap',COMMA_ADV,'During the storm the dog hid under the bed.','storm','“During the storm” tells us when — comma after it.'],
  ['p12','punct','gap',COMMA_ADV,'Next to the tank there is a heat lamp.','tank','“Next to the tank” tells us where — comma after it.'],
  // list commas
  ['p13','punct','gap',COMMA_LIST,'We saw lions, tigers zebras and giraffes.','tigers','Put a comma between each item in a list, except before the final “and”.'],
  ['p14','punct','gap',COMMA_LIST,'I packed a torch, a map a drink and a coat.','map','Each item is separated by a comma: a torch, a map, a drink and a coat.'],
  ['p15','punct','gap',COMMA_LIST,'Bearded dragons eat crickets, worms leaves and peppers.','worms','crickets, worms, leaves and peppers.'],
  ['p16','punct','gap',COMMA_LIST,'My favourite colours are mint, turquoise gold and maroon.','turquoise','mint, turquoise, gold and maroon.'],
  ['p17','punct','gap',COMMA_LIST,'She needs scissors glue, paper and paint.','scissors','scissors, glue, paper and paint.'],
  // capitals
  ['p18','punct','tap',TAPQ.cap,'We visited the zoo in london last summer.','london','London is the name of a place (a proper noun), so it needs a capital letter.'],
  ['p19','punct','tap',TAPQ.cap,'my brother and I went to the cinema.','my','Every sentence starts with a capital letter.'],
  ['p20','punct','tap',TAPQ.cap,'Our holiday starts on monday morning.','monday','Days of the week always have capital letters.'],
  ['p21','punct','tap',TAPQ.cap,'Mrs Patel asked if sam had finished.','sam','Sam is a name (a proper noun), so it needs a capital letter.'],
  ['p22','punct','tap',TAPQ.cap,'We flew to spain for half term.','spain','Countries are proper nouns and need capital letters.'],
  // speech
  ['p23','punct','mc','Which sentence uses inverted commas correctly?',['“Can I hold the gecko?” asked Ruby.','“Can I hold the gecko? asked Ruby.”','Can I hold the gecko? “asked Ruby.”','“Can I hold the gecko” asked Ruby?'],'Only the words spoken go inside the inverted commas, and the question mark goes inside too.'],
  ['p24','punct','mc','Which sentence uses inverted commas correctly?',['Dad said, “It is time for bed.”','Dad said “It is time for bed.','“Dad said, It is time for bed.”','Dad said, It is time for “bed.”'],'The spoken words “It is time for bed.” go inside the inverted commas, with a comma after “said”.'],
  ['p25','punct','mc','Which sentence uses inverted commas correctly?',['“Look at that shrimp!” shouted Ben.','“Look at that shrimp! shouted Ben.”','Look at that “shrimp!” shouted Ben.','“Look at that shrimp” shouted Ben!'],'The exclamation mark belongs to the spoken words, so it goes inside the inverted commas.'],
  ['p26','punct','mc','Choose the missing punctuation: “Where are you going__” asked Mum.',['?','!','.',','],'The speech is a question, so it ends with a question mark inside the inverted commas.'],
  ['p27','punct','mc','Choose the missing punctuation: “Let’s feed the fish__” said Ella.',[',','.','?',';'],'When a statement is followed by who said it, use a comma before the closing inverted commas.'],
  ['p28','punct','mc','Choose the missing punctuation: “Watch out__” yelled the lifeguard.',['!','?',';',':'],'“Yelled” tells us it was shouted, so an exclamation mark fits best.'],
  // apostrophes — possession
  ['p29','punct','mc','How do you write: the tail belonging to <b>one lizard</b>?',['the lizard’s tail','the lizards’ tail','the lizards tail','the lizard’s’ tail'],'One owner: add ’s → the lizard’s tail.'],
  ['p30','punct','mc','How do you write: the bags belonging to <b>the girls</b>?',['the girls’ bags','the girl’s bags','the girls bag’s','the girls’s bags'],'Plural ending in s: just add an apostrophe after the s → girls’.'],
  ['p31','punct','mc','How do you write: the toys belonging to <b>the children</b>?',['the children’s toys','the childrens’ toys','the childrens toys','the children’ toys'],'“Children” is plural but doesn’t end in s, so add ’s → children’s.'],
  ['p32','punct','mc','How do you write: the car belonging to <b>James</b>?',['James’s car','Jame’s car','James car’s','Jameses car'],'One owner whose name ends in s: you can add ’s → James’s.'],
  ['p33','punct','mc','How do you write: the nests belonging to <b>the birds</b>?',['the birds’ nests','the bird’s nests','the birds nest’s','the birds’s nests'],'Many birds (plural ending in s): apostrophe after the s → birds’.'],
  ['p34','punct','mc','Which sentence uses an apostrophe correctly?',['The dog wagged its tail.','The dog wagged it’s tail.','The dog’s wagged its tail.','The dog wagged its’ tail.'],'“its” (belonging to it) has no apostrophe. “it’s” only means “it is”.'],
  ['p35','punct','mc','How do you write: the hat belonging to <b>my teacher</b>?',['my teacher’s hat','my teachers’ hat','my teachers hat','my teacher’s’ hat'],'One teacher: add ’s → teacher’s.'],
  // contractions
  ['p36','punct','mc','What is the short form of <b>do not</b>?',['don’t','do’nt','dont’','d’not'],'The apostrophe replaces the missing letter (the o in not): don’t.'],
  ['p37','punct','mc','What is the short form of <b>they are</b>?',['they’re','their','there','they’r'],'The apostrophe replaces the missing a: they’re.'],
  ['p38','punct','mc','What is the short form of <b>should have</b>?',['should’ve','should of','shouldv’e','should’have'],'should have → should’ve. Never write “should of”.'],
  ['p39','punct','mc','What is the short form of <b>I will</b>?',['I’ll','Il’l','I’ill','Ill'],'The apostrophe replaces “wi”: I’ll.'],
  ['p40','punct','mc','What is the short form of <b>would not</b>?',['wouldn’t','would’nt','wouldnt','wo’nt'],'The apostrophe goes where the o of “not” was: wouldn’t.'],
  // end punctuation
  ['p41','punct','mc','Which sentence should end with a <b>question mark</b>?',['Where did you put my book','Put your book away','What a brilliant book that was','I put the book on the shelf'],'It asks something, so it needs a question mark.'],
  ['p42','punct','mc','Which sentence should end with an <b>exclamation mark</b>?',['What a huge spider that is','Where is the spider','The spider is in the bath','Is that a spider'],'Sentences starting “What a…” or “How…” that show surprise are exclamations.'],
  ['p43','punct','mc','Which sentence is a <b>command</b>?',['Close the door.','The door is closed.','Is the door closed?','What a heavy door!'],'A command tells someone to do something, and usually starts with a bossy verb (“Close”).'],

  // grammar
  ['g1','grammar','tap',TAPQ.det,'I would like another drink.','another','A determiner comes before a noun: “another drink”.'],
  ['g2','grammar','tap',TAPQ.det,'Can you see those tiny lambs?','those','“those” tells us which lambs — it is a determiner.'],
  ['g3','grammar','tap',TAPQ.det,'She bought several apples.','several','“several” tells us how many apples — it is a determiner.'],
  ['g4','grammar','mc','Choose <b>a</b> or <b>an</b>: ___ unusual taste',['an','a'],'Use “an” before a vowel sound: an unusual taste.'],
  ['g5','grammar','mc','Choose <b>a</b> or <b>an</b>: ___ honest mistake',['an','a'],'“honest” starts with a vowel sound (the h is silent), so “an”.'],
  ['g6','grammar','mc','Choose <b>a</b> or <b>an</b>: ___ unicorn',['a','an'],'“unicorn” starts with a “you” sound, which is a consonant sound — so “a”.'],
  ['g7','grammar','mc','Choose <b>a</b> or <b>an</b>: ___ hour',['an','a'],'The h in “hour” is silent, so it starts with a vowel sound: an hour.'],
  ['g8','grammar','tap',TAPQ.prep,'The gecko hid under the leaf.','under','“under” tells us where the gecko hid.'],
  ['g9','grammar','tap',TAPQ.prep,'We walked through the forest.','through','“through” tells us where we walked.'],
  ['g10','grammar','tap',TAPQ.prep,'My hamster sleeps during the day.','during','“during” tells us when — prepositions can show time too.'],
  ['g11','grammar','tap',TAPQ.prep,'Put the lid on the tank.','on','“on” tells us where the lid goes.'],
  ['g12','grammar','tap',TAPQ.adv,'Ed ran home quickly.','quickly','“quickly” tells us how Ed ran.'],
  ['g13','grammar','tap',TAPQ.adv,'The fish swam gracefully around the tank.','gracefully','“gracefully” describes how the fish swam.'],
  ['g14','grammar','tap',TAPQ.adv,'We will go shopping tomorrow.','tomorrow','“tomorrow” tells us when — it is an adverb of time.'],
  ['g15','grammar','tap',TAPQ.conj,'I wanted to play outside but it was raining.','but','“but” joins the two parts of the sentence.'],
  ['g16','grammar','tap',TAPQ.conj,'We stayed in because it was cold.','because','“because” joins the clauses and gives a reason.'],
  ['g17','grammar','mc','<i>Remember your coat <b>if</b> you go outside.</i><br>“if” is a…',['subordinating conjunction','co-ordinating conjunction','preposition','adverb'],'“if you go outside” doesn’t make sense on its own, so “if” is subordinating.'],
  ['g18','grammar','mc','<i>I like apples <b>and</b> I like pears.</i><br>“and” is a…',['co-ordinating conjunction','subordinating conjunction','preposition','determiner'],'“and” joins two equal clauses, so it is co-ordinating.'],
  ['g19','grammar','mc','<i>Lucy and Sam went swimming. <u>Lucy and Sam</u> loved it.</i><br>Which pronoun can replace the underlined words?',['They','Them','She','We'],'“They” replaces more than one person at the start of a sentence.'],
  ['g20','grammar','mc','<i>Give the book to Tom.</i> → Give the book to ___.',['him','he','his','they'],'After “to” we use “him”, not “he”.'],
  ['g21','grammar','mc','It is Gary and Bob’s dog — it is ___.',['theirs','there’s','their','them'],'“theirs” is the possessive pronoun for something belonging to them.'],
  ['g22','grammar','mc','That pen belongs to me. It is ___.',['mine','my','me','I'],'“mine” is the possessive pronoun.'],
  ['g23','grammar','mc','This scarf belongs to her. It is ___.',['hers','her’s','her','she'],'“hers” — possessive pronouns never have an apostrophe.'],
  ['g24','grammar','mc','Choose the <b>present perfect</b>: I ___ my homework.',['have finished','finished','am finishing','finish'],'The present perfect uses “have” or “has” + verb: have finished.'],
  ['g25','grammar','mc','Choose the <b>present perfect</b>: She ___ in Sweden since May.',['has lived','lived','lives','is living'],'“has lived” — has + verb is the present perfect.'],
  ['g26','grammar','mc','Which sentence is in the <b>past progressive</b>?',['We were walking to school.','We walked to school.','We are walking to school.','We walk to school.'],'Past progressive = was/were + -ing: “were walking”.'],
  ['g27','grammar','mc','Which sentence is in the <b>present progressive</b>?',['He is nodding.','He nodded.','He was nodding.','He nods.'],'Present progressive = am/is/are + -ing: “is nodding”.'],
  ['g28','grammar','mc','Choose the <b>Standard English</b>: We ___ playing football.',['were','was','is','be'],'With “we”, use “were”: we were.'],
  ['g29','grammar','mc','Choose the <b>Standard English</b>: I ___ my homework yesterday.',['did','done','do','doed'],'“did” is the simple past. “done” needs “have” in front: I have done.'],
  ['g30','grammar','mc','Choose the <b>Standard English</b>: They should ___ been more careful.',['have','of','off','a'],'It is “should have”, never “should of”.'],
  ['g31','grammar','mc','Choose the <b>Standard English</b>: I haven’t got ___ sweets.',['any','no','none','nothing'],'“haven’t got no” is a double negative. Use “any”.'],
  ['g32','grammar','mc','What is the past tense of <b>catch</b>?',['caught','catched','cought','catches'],'catch → caught (an irregular verb).'],
  ['g33','grammar','mc','Which is an <b>expanded noun phrase</b>?',['the tall girl with large glasses','the girl','ran quickly home','because it rained'],'It has a noun (girl) with extra describing words before and after it.'],
  ['g34','grammar','mc','Which sentence starts with a <b>fronted adverbial</b>?',['After lunch, we played chess.','We played chess after lunch.','Chess is a fun game.','We played chess and then ate.'],'“After lunch,” comes before the verb and tells us when.'],
  ['g35','grammar','mc','<i>I like football because it is fun.</i><br>Which part is the <b>subordinate clause</b>?',['because it is fun','I like football','I like','football because'],'“because it is fun” doesn’t make sense on its own.'],
  ['g36','grammar','mc','<i>Sally was angry because Jim had lied.</i><br>Which part is the <b>main clause</b>?',['Sally was angry','because Jim had lied','Jim had lied','angry because'],'“Sally was angry” makes sense on its own — it is the main clause.'],
  ['g37','grammar','mc','<i>The dog was very <b>friendly</b>.</i><br>What word class is “friendly”?',['adjective','adverb','verb','noun'],'“friendly” describes the dog (a noun), so it is an adjective — even though it ends in -ly!'],
  ['g38','grammar','mc','<i>We arrived at the party <b>early</b>.</i><br>What word class is “early”?',['adverb','adjective','noun','preposition'],'“early” tells us when we arrived (describes the verb), so it is an adverb.'],

  // vocabulary — prefixes and suffixes, homophones
  ['v1','vocab','mc','Add a prefix to make the opposite of <b>appear</b>.',['disappear','unappear','misappear','inappear'],'dis- + appear = disappear.'],
  ['v2','vocab','mc','Add a prefix to make the opposite of <b>possible</b>.',['impossible','unpossible','dispossible','inpossible'],'Before p, the prefix in- changes to im-: impossible.'],
  ['v3','vocab','mc','Add a prefix to make the opposite of <b>legal</b>.',['illegal','unlegal','inlegal','dislegal'],'Before l, in- changes to il-: illegal.'],
  ['v4','vocab','mc','Add a prefix to make the opposite of <b>regular</b>.',['irregular','unregular','disregular','inregular'],'Before r, in- changes to ir-: irregular.'],
  ['v5','vocab','mc','Which word means <b>to behave badly</b>?',['misbehave','disbehave','unbehave','imbehave'],'mis- means wrongly or badly: misbehave.'],
  ['v6','vocab','mc','Add a prefix to make the opposite of <b>correct</b>.',['incorrect','uncorrect','discorrect','imcorrect'],'in- + correct = incorrect.'],
  ['v7','vocab','mc','The prefix <b>sub-</b> (as in submarine) means…',['under','again','against','self'],'sub- means under or below: a submarine goes under the sea.'],
  ['v8','vocab','mc','The prefix <b>re-</b> (as in redo) means…',['again','not','under','before'],'re- means again: redo = do again.'],
  ['v9','vocab','mc','The prefix <b>anti-</b> (as in antiseptic) means…',['against','again','under','many'],'anti- means against: antiseptic fights germs.'],
  ['v10','vocab','mc','The prefix <b>auto-</b> (as in autograph) means…',['self or own','against','many','under'],'auto- means self: an autograph is your own signature.'],
  ['v11','vocab','mc','The prefix <b>super-</b> (as in superstar) means…',['above or more than','under','again','not'],'super- means above or more than.'],
  ['v12','vocab','mc','The prefix <b>inter-</b> (as in international) means…',['between','inside','under','against'],'inter- means between: international = between nations.'],
  ['v13','vocab','mc','<b>inform</b> + ation =',['information','informtion','informasion','infomation'],'Just add -ation: information.'],
  ['v14','vocab','mc','<b>adore</b> + ation =',['adoration','adoreation','adortion','adorasion'],'Drop the e, then add -ation: adoration.'],
  ['v15','vocab','mc','<b>danger</b> + ous =',['dangerous','dangrous','dangerus','dangerouse'],'danger + ous = dangerous.'],
  ['v16','vocab','mc','<b>fame</b> + ous =',['famous','fameous','famus','faimous'],'Drop the e before adding -ous: famous.'],
  ['v17','vocab','mc','A person who plays <b>music</b> is a…',['musician','musision','musition','musican'],'Words ending in -ic usually become -ician for a person: musician.'],
  ['v18','vocab','mc','A person who does <b>magic</b> is a…',['magician','magition','magicion','magicsian'],'magic → magician.'],
  ['v19','vocab','mc','Which spelling is correct? (<b>divide</b> → noun)',['division','divition','divission','devision'],'divide → division (-sion).'],
  ['v20','vocab','mc','Which spelling is correct? (<b>discuss</b> → noun)',['discussion','discusion','discution','discusstion'],'Words ending in -ss take -ssion: discussion.'],
  ['v21','vocab','mc','<b>gentle</b> + ly =',['gently','gentlely','gentley','gentily'],'If a word ends in -le, change the -le to -ly: gently.'],
  ['v22','vocab','mc','<b>happy</b> + ly =',['happily','happyly','happly','happiely'],'Change the y to i, then add -ly: happily.'],
  ['v23','vocab','mc','<b>basic</b> + ly =',['basically','basicly','basicaly','basiclly'],'Words ending in -ic take -ally: basically.'],
  ['v24','vocab','mc','<b>frantic</b> + ly =',['frantically','franticly','franticaly','franticlly'],'Words ending in -ic take -ally: frantically.'],
  ['v25','vocab','mc','Choose the right word: I can ___ the birds singing.',['hear','here'],'“hear” is what you do with your ear.'],
  ['v26','vocab','mc','Choose the right word: Our dog wagged ___ tail.',['its','it’s'],'“its” means belonging to it. “it’s” means it is.'],
  ['v27','vocab','mc','Choose the right word: She tied a ___ in the rope.',['knot','not'],'A knot is a twist tied in rope.'],
  ['v28','vocab','mc','Choose the right word: The bus ___ is £2.',['fare','fair'],'A fare is the price of a journey.'],
  ['v29','vocab','mc','Choose the right word: I ___ the ball across the field.',['threw','through'],'“threw” is the past tense of throw.'],
  ['v30','vocab','mc','Choose the right word: They left ___ coats on the bus.',['their','there','they’re'],'“their” means belonging to them.'],
  ['v31','vocab','mc','Choose the right word: ___ going to the zoo tomorrow.',['They’re','Their','There'],'“They’re” is short for “they are”.'],
  ['v32','vocab','mc','Choose the right word: The ___ on my bike stopped working.',['brake','break'],'A brake slows you down. A break is a pause or something snapping.'],
  ['v33','vocab','mc','Choose the right word: The queen’s ___ lasted seventy years.',['reign','rain','rein'],'A reign is the time a king or queen rules.'],
  ['v34','vocab','mc','Choose the right word: I ___ the answer!',['know','no'],'“know” (with a silent k) means to have the answer in your head.'],
  ['v35','vocab','mc','Choose the right word: My ___ hurts after running.',['heel','heal','he’ll'],'Your heel is the back of your foot.'],
  ['v36','vocab','mc','Choose the right word: We need to ___ for the bus.',['wait','weight'],'“wait” means stay until something happens. “weight” is how heavy something is.'],

  // spelling (Year 3/4 word list)
  ...[['accident','acident','accidant','axident'],['believe','beleive','belive','beleeve'],['calendar','calender','calandar','callendar'],['February','Febuary','Februry','Febrary'],['library','libary','librery','liberry'],['separate','seperate','separite','seprate'],['surprise','suprise','surprize','serprise'],['different','diffrent','diferent','differant'],['disappear','dissappear','disapear','dissapear'],['island','iland','islend','ighland'],['knowledge','knowlege','nowledge','knowladge'],['probably','probly','probabley','probebly'],['actually','actualy','acctually','actully'],['favourite','favourit','faverite','favrite'],['guard','gaurd','garde','gard'],['strength','strenth','strenght','strengh'],['naughty','norty','naughtey','noughty'],['caught','cought','caugt','corght'],['quarter','quater','qaurter','quarta'],['height','hight','heigth','hieght'],['weight','weigth','wieght','whieght'],['exercise','excercise','exersise','exercize'],['grammar','grammer','gramar','grammur'],['century','centery','sentury','centuary'],['though','thoe','thogh','thow'],['material','materiel','matirial','materal'],['peculiar','peculier','pecular','peckuliar'],['occasion','ocassion','occassion','ocasion']]
    .map((w, i) => ['s' + (i + 1), 'spell', 'mc', 'Which word is <b>spelt correctly</b>?', w, `The correct spelling is “${w[0]}”.`]),

  // comprehension
  ...(() => {
    const P = {
      cham: 'Chameleons are famous for changing colour. Many people think they change colour to hide, but scientists have found that they mostly change colour to show their mood, or to warm up and cool down. A chameleon that wants to warm up turns a darker shade, because dark colours soak up more heat from the sun.',
      beard: 'Bearded dragons come from the hot, dry deserts of Australia. They get their name from the spiky skin under their chin, which puffs up and turns dark when they feel threatened. In the wild they eat insects and plants, and young dragons need more insects than adults to help them grow.',
      shrimp: 'Ellie pressed her nose against the glass. Behind it, a tiny cherry shrimp was busily picking at a green leaf. “It’s like it’s sweeping the floor,” she whispered, not wanting to scare it. Her grandad smiled. “They’re the tank’s cleaners,” he said. “Without them, the water would soon get dirty.”',
      leo: 'Unlike most geckos, leopard geckos cannot climb glass because they do not have sticky toe pads. They also have eyelids, so they can blink — something many other geckos cannot do. If a predator grabs its tail, a leopard gecko can drop it and escape. The tail grows back, but it is usually shorter and fatter.',
      dive: 'Sam’s hands were shaking as he climbed the ladder to the diving board. Below him the water glittered. He took a deep breath, counted to three and jumped. When he came up, spluttering, everyone was cheering — and he was grinning from ear to ear.',
      axo: 'The axolotl is a type of salamander from lakes near Mexico City. Unlike most salamanders, it keeps its feathery gills and lives in water its whole life. Axolotls are famous because they can regrow lost legs, and even parts of their heart.'
    };
    const Q = [
      ['cham','Why does a chameleon turn darker when it wants to warm up?',['Dark colours soak up more heat','Dark colours help it hide','It is feeling angry','It is going to sleep'],'The text says dark colours soak up more heat from the sun.'],
      ['cham','What do many people <b>wrongly</b> think about chameleons?',['They change colour to hide','They change colour to warm up','They eat leaves','They live in water'],'“Many people think they change colour to hide, but…” — the word “but” tells us this is not quite right.'],
      ['beard','Where do bearded dragons come from?',['Australia','Africa','South America','Asia'],'“Bearded dragons come from the hot, dry deserts of Australia.”'],
      ['beard','When does a bearded dragon puff up its beard?',['When it feels threatened','When it is hungry','When it is asleep','When it is cold'],'The beard puffs up and turns dark “when they feel threatened”.'],
      ['beard','Who needs to eat more insects?',['Young dragons','Adult dragons','Neither','Only pet dragons'],'“young dragons need more insects than adults to help them grow.”'],
      ['shrimp','Why did Ellie whisper?',['She didn’t want to scare the shrimp','She had a sore throat','Grandad was asleep','She was telling a secret'],'She whispered, “not wanting to scare it”.'],
      ['shrimp','What job do the shrimp do in the tank?',['They keep it clean','They feed the fish','They make bubbles','They guard the eggs'],'Grandad says they are the tank’s cleaners.'],
      ['shrimp','Which word shows the shrimp was working hard?',['busily','tiny','green','whispered'],'“busily” tells us it was working away.'],
      ['leo','What can leopard geckos do that many other geckos cannot?',['Blink','Climb glass','Fly','Change colour'],'They have eyelids, “so they can blink”.'],
      ['leo','Why can’t leopard geckos climb glass?',['They have no sticky toe pads','Their tails are too heavy','They are too big','They are scared of heights'],'“they do not have sticky toe pads.”'],
      ['leo','What is a regrown tail usually like?',['Shorter and fatter','Longer and thinner','Exactly the same','Brighter in colour'],'“it is usually shorter and fatter.”'],
      ['dive','How did Sam feel at the start?',['Nervous','Bored','Angry','Sleepy'],'His hands were shaking — a sign of nerves.'],
      ['dive','How did Sam feel at the end?',['Happy and proud','Scared','Upset','Cross'],'He was grinning and everyone was cheering.'],
      ['dive','Which phrase shows Sam was very happy?',['grinning from ear to ear','hands were shaking','took a deep breath','counted to three'],'A grin from ear to ear is a huge smile.'],
      ['axo','Where do axolotls live in the wild?',['Lakes near Mexico City','Deserts in Australia','Rivers in England','The deep ocean'],'“from lakes near Mexico City.”'],
      ['axo','What makes axolotls famous?',['They can regrow body parts','They can fly','They change colour','They live for 200 years'],'They “can regrow lost legs, and even parts of their heart.”'],
      ['axo','Is this text fiction or non-fiction?',['Non-fiction — it gives facts','Fiction — it tells a story','Fiction — it has characters','Poetry — it rhymes'],'It gives real facts about an animal, so it is non-fiction.']
    ];
    return Q.map((q, i) => ['c' + (i + 1), 'comp', 'mc', q[1], q[2], q[3], P[q[0]]]);
  })()
];

/* ---------- bonus riddles / verbal reasoning ---------- */
const RIDDLES = [
  ['Odd one out: <b>gecko, chameleon, goldfish, iguana</b>',['goldfish','gecko','chameleon','iguana'],'The others are all reptiles. A goldfish is a fish.'],
  ['<b>Hot</b> is to <b>cold</b> as <b>up</b> is to…',['down','high','sky','over'],'They are opposites.'],
  ['If <b>CAT</b> is written as <b>DBU</b>, how is <b>DOG</b> written?',['EPH','EOG','DPH','FQI'],'Each letter moves on one place in the alphabet: D→E, O→P, G→H.'],
  ['Which word goes in front of all of these: <b>ball, man, flake</b>?',['snow','foot','rain','fire'],'snowball, snowman, snowflake.'],
  ['What comes next? <b>2, 4, 8, 16, …</b>',['32','20','24','18'],'Each number doubles.'],
  ['Rearrange <b>L W O</b> to make a bird.',['owl','cow','emu','jay'],'L, W, O → OWL.'],
  ['What has keys but can’t open locks?',['A piano','A door','A car','A diary'],'A piano has keys you press to play.'],
  ['What gets wetter the more it dries?',['A towel','A sponge','Rain','A fish'],'A towel gets wet as it dries you.'],
  ['<b>Book</b> is to <b>read</b> as <b>song</b> is to…',['sing','write','page','loud'],'You read a book; you sing a song.'],
  ['Odd one out: <b>square, triangle, circle, cube</b>',['cube','square','triangle','circle'],'A cube is 3-D. The others are flat 2-D shapes.'],
  ['Which word means the same as <b>enormous</b>?',['huge','tiny','heavy','loud'],'Enormous and huge both mean very big.'],
  ['Which word is the opposite of <b>ancient</b>?',['modern','old','broken','huge'],'Ancient means very old; modern means new.'],
  ['An animal is hidden across two words: <i>The ca<b>b at</b> the station was late.</i> Which animal?',['bat','cat','ant','owl'],'ca<b>b at</b> hides “bat”.'],
  ['An animal is hidden across two words: <i>She <b>came l</b>ate to school.</i> Which animal?',['camel','eel','mole','seal'],'<b>came l</b>ate hides “camel”.'],
  ['What comes next? <b>A, C, E, G, …</b>',['I','H','J','K'],'Skip one letter each time: G, (H), I.'],
  ['Which word joins with <b>sun</b> to make a new word?',['flower','tree','dog','cold'],'sun + flower = sunflower.'],
  ['What has a neck but no head?',['A bottle','A giraffe','A snake','A sock'],'A bottle has a neck at the top.'],
  ['<b>Fish</b> is to <b>water</b> as <b>bird</b> is to…',['air','nest','feather','egg'],'Fish move through water; birds move through air.'],
  ['I’m tall when I’m young and short when I’m old. What am I?',['A candle','A tree','A person','A puppy'],'A candle gets shorter as it burns.'],
  ['If 3 cats catch 3 mice in 3 minutes, how many cats catch 6 mice in 6 minutes?',['3','6','9','12'],'Each cat catches 1 mouse every 3 minutes, so in 6 minutes the same 3 cats catch 6.'],
  ['Which letter comes next? <b>J, F, M, A, M, J, J, …</b>',['A','S','J','M'],'They are the first letters of the months: …June, July, August.'],
  ['Odd one out: <b>shrimp, crab, lobster, octopus</b>',['octopus','shrimp','crab','lobster'],'Shrimp, crabs and lobsters are crustaceans with hard shells. An octopus is not.'],
  ['Odd one out: <b>Mercury, Mars, Moon, Venus</b>',['Moon','Mercury','Mars','Venus'],'The Moon is not a planet.'],
  ['Which word becomes shorter when you add two letters to it?',['short','long','tall','small'],'short + er = shorter!'],
  ['If A=1, B=2, C=3…, what word is <b>3 1 20</b>?',['CAT','BAT','CAR','ACT'],'3=C, 1=A, 20=T.'],
  ['<b>Brother</b> is to <b>sister</b> as <b>uncle</b> is to…',['aunt','niece','cousin','father'],'Uncle and aunt are the boy/girl pair, like brother and sister.'],
  ['What comes next? <b>1, 4, 9, 16, …</b>',['25','20','24','32'],'These are square numbers: 1×1, 2×2, 3×3, 4×4, then 5×5 = 25.'],
  ['Odd one out: <b>12, 18, 24, 31</b>',['31','12','18','24'],'12, 18 and 24 are in the 6 times table. 31 is not.'],
  ['<b>Paw</b> is to <b>dog</b> as <b>hoof</b> is to…',['horse','cat','bird','fish'],'A horse has hooves.'],
  ['What has hands but cannot clap?',['A clock','A glove','A monkey','A baby'],'A clock has an hour hand and a minute hand.'],
  ['Rearrange <b>E L M A C</b> to make an animal.',['camel','eagle','llama','mole'],'E L M A C → CAMEL.'],
  ['Which word fits both: <i>a ___ of cards</i> and <i>the ___ of a ship</i>?',['deck','pack','floor','sail'],'A deck of cards, and a ship’s deck.'],
  ['What comes once in a minute, twice in a moment, but never in a thousand years?',['The letter M','A second','A blink','The letter E'],'Look at the letters: miNute has one M, MoMent has two, “a thousand years” has none.'],
  ['Tom is taller than Ali. Ali is taller than Ben. Who is the <b>shortest</b>?',['Ben','Ali','Tom','Can’t tell'],'Tom > Ali > Ben, so Ben is shortest.'],
  ['Mia is older than Zoe. Zoe is older than Kit. Who is the <b>oldest</b>?',['Mia','Zoe','Kit','Can’t tell'],'Mia > Zoe > Kit.'],
  ['<b>Big</b> is to <b>bigger</b> as <b>good</b> is to…',['better','gooder','best','goodest'],'good → better (an irregular comparative).'],
  ['What comes next? <b>100, 90, 81, 73, …</b>',['66','65','63','70'],'It goes down by 10, then 9, then 8, so next by 7: 73 − 7 = 66.'],
  ['A shepherd has 17 sheep. <b>All but 9</b> run away. How many are left?',['9','8','17','26'],'“All but 9” means 9 stay.'],
  ['Which word can go after all of these: <b>foot, basket, snow</b>?',['ball','man','board','flake'],'football, basketball, snowball.'],
  ['Rearrange the letters of <b>LISTEN</b> to make a word that means quiet.',['silent','tinsel','enlist','inlets'],'LISTEN → SILENT (they use exactly the same letters!).']
].map((r, i) => ({ id: 'r' + (i + 1), q: r[0], opts: r[1], ex: r[2] }));

/* ---------- labels ---------- */
const TOPICS = {
  place: 'Place value', addsub: 'Adding & subtracting', mult: 'Multiplication', div: 'Division', frac: 'Fractions', dec: 'Decimals',
  round: 'Rounding & estimating', roman: 'Roman numerals', neg: 'Negative numbers', time: 'Time', measure: 'Measures', money: 'Money',
  area: 'Area & perimeter', shape: 'Shapes & angles', coord: 'Coordinates', seq: 'Sequences', problem: 'Word problems',
  punct: 'Punctuation', grammar: 'Grammar', vocab: 'Prefixes, suffixes & homophones', spell: 'Spelling', comp: 'Reading comprehension'
};
const MATH_TOPICS = Object.keys(MATHS);
const ENG_TOPICS = ['punct', 'grammar', 'vocab', 'spell', 'comp'];
const SPRINT_CYCLE = [7, 8, 6, 9, 12, 4, 3, 11, 7, 8, 6, 9, 12];

function weightOf(stats, t) { const s = stats && stats[t]; const acc = s && s.t >= 3 ? s.c / s.t : 0.75; return 1 + 2 * (1 - acc); }
function weightedPick(r, items, w) { const tot = items.reduce((a, it) => a + w(it), 0); let x = r.f() * tot; for (const it of items) { x -= w(it); if (x <= 0) return it; } return items[items.length - 1]; }

function buildEnglish(r, item) {
  const [id, topic, kind, q, x, ex, passage] = item;
  if (kind === 'mc') { const opts = r.shuffle(x); return { id, kind: 'mc', topic, q, opts, a: opts.indexOf(x[0]), ex, passage }; }
  const words = x.split(' ');
  const a = item[5] === undefined ? -1 : words.findIndex(w => w.replace(/[.,!?;:“”]/g, '') === item[5]);
  return { id, kind, topic, q, words, a, ex: item[6] };
}

/* Daily set: deterministic from date + child; adapts to weak topics; avoids recently used English items. */
function daily(dateStr, opts) {
  opts = opts || {}; const stats = opts.stats || {}; const used = new Set(opts.usedEng || []); const usedR = new Set(opts.usedRiddles || []);
  const r = rng('big|' + dateStr);
  const maths = []; let pool = MATH_TOPICS.slice();
  for (let k = 0; k < 5; k++) { const t = weightedPick(r, pool, tt => weightOf(stats, tt)); pool = pool.filter(x => x !== t); maths.push(MATHS[t](r)); }
  const pickEn = (filter) => { const cand = EN.filter(e => filter(e) && !used.has(e[0])); const src = cand.length ? cand : EN.filter(filter); const it = r.pick(src); used.add(it[0]); return it; };
  const eng = [pickEn(e => e[1] === 'punct'), pickEn(e => e[1] === 'punct')];
  let etp = ['grammar', 'vocab', 'spell', 'comp'];
  for (let k = 0; k < 3; k++) { const t = weightedPick(r, etp, tt => weightOf(stats, tt)); etp = etp.filter(x => x !== t); eng.push(pickEn(e => e[1] === t)); }
  const english = eng.map(it => buildEnglish(r, it));
  // interleave maths and English
  const qs = []; for (let k = 0; k < 5; k++) { qs.push(maths[k]); qs.push(english[k]); }
  const rc = RIDDLES.filter(x => !usedR.has(x.id)); const rd = r.pick(rc.length ? rc : RIDDLES); const ropts = r.shuffle(rd.opts);
  const riddle = { id: rd.id, kind: 'mc', topic: 'riddle', q: rd.q, opts: ropts, a: ropts.indexOf(rd.opts[0]), ex: rd.ex };
  const dayN = Math.floor(Date.parse(dateStr + 'T12:00:00Z') / 864e5);
  const dow = new Date(dateStr + 'T12:00:00Z').getUTCDay();
  const table = dow === 0 ? 'mix' : SPRINT_CYCLE[dayN % SPRINT_CYCLE.length];
  return { date: dateStr, qs, riddle, table };
}

function sprintQ(r, table) {
  const t = table === 'mix' ? r.i(3, 12) : table; const n = r.i(2, 12);
  if (r.f() < .15) return { q: `${t * n} ÷ ${t}`, a: n };
  return r.f() < .5 ? { q: `${n} × ${t}`, a: n * t } : { q: `${t} × ${n}`, a: n * t };
}

/* Answer checking */
function parseVal(s) {
  s = String(s).trim().replace(/[£,\s]/g, '').replace(/−/g, '-');
  if (/^-?\d+\/\d+$/.test(s)) { const [n, d] = s.split('/').map(Number); return d ? n / d : NaN; }
  return s === '' || s === '-' || s === '.' ? NaN : Number(s);
}
function checkNum(q, input) {
  const v = parseVal(input), a = parseVal(q.a);
  if (isNaN(v)) return false;
  if (q.frac && !String(input).includes('/')) return false;
  return Math.abs(v - a) < 1e-9;
}

const QB = { rng, daily, sprintQ, checkNum, TOPICS, MATH_TOPICS, ENG_TOPICS, EN, RIDDLES, MATHS, buildEnglish };
G.QB = QB; if (typeof module !== 'undefined') module.exports = QB;
})(typeof globalThis !== 'undefined' ? globalThis : this);
