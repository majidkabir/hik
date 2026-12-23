// Checks the numbers in docs/STORY.md.   node tools/story-check.mjs [runs]
// Design check only: a rough model, not the game. 1 m = Hik without his hat. Seconds and metres.
const K = {
  g: 24, bodyW: 0.5, standH: 0.85, squatH: 0.6, squatIn: 0.08,
  tapT: 0.10, fullT: 0.90, escapeT: 1.35, hMin: 0.8, hMax: 2.6, hEscape: 1.4, afterT: 1.0,
};
const LEAN = 0.12;
const speed = d => 3.2 + 2.4 * (1 - Math.exp(-d / 350));
const own = d => Math.max(2.0, 2.6 - 0.6 * d / 500);              // seconds between hiccups he has by himself
const ahead = d => 0.8 * (7.5 + 2 * Math.min(1, d / 500));        // metres of street the player can see in front
const slackK = d => 1 + 0.7 * Math.exp(-d / 220);                 // gap multiplier
const height = t => K.hMin + (K.hMax - K.hMin) * Math.min(1, Math.max(0, (t - K.tapT) / (K.fullT - K.tapT)));
const air = h => Math.sqrt(8 * h / K.g);

const OB = { // lo..hi = solid band. from = first distance. hop = needed action
  kerb:     { w: 0.3, lo: 0, hi: 0.2, from: 0 },
  bin:      { w: 0.7, lo: 0, hi: 1.0, from: 0 },
  binLying: { w: 1.1, lo: 0, hi: 0.7, from: 500 },
  lamp:     { w: 0.6, lo: 0.7, hi: 9, from: 0 },
  washing:  { w: 1.8, lo: 2.0, hi: 9, from: 60, over: 'kerb' },
  bikes:    { w: 3.0, lo: 0, hi: 1.0, from: 60, n: 6 },
  hammock:  { w: 2.4, lo: 1.05, hi: 9, from: 60 },
  undrawnS: { w: 1.2, pit: 1, from: 170 },
  undrawnL: { w: 2.4, pit: 1, from: 280 },
  cone:     { w: 0.5, lo: 0, hi: 0.7, from: 170, echo: 1 },
  barrier:  { w: 0.3, lo: 0, hi: 1.6, from: 170 },
  crossout: { w: 0.9, lo: 0, hi: 1.5, from: 280 },
  ducks:    { w: 2.0, lo: 0, hi: 0.35, from: 390 },
  jogger:   { w: 0.5, lo: 0, hi: 1.25, rel: 1.0, from: 390 },
};
const f = (n, d = 2) => n.toFixed(d);
function win(o, h, v) {
  if (o.pit) return air(h) - o.w / v;
  if (h <= o.hi) return -1;
  return 2 * Math.sqrt(2 * (h - o.hi) / K.g) - (o.w + K.bodyW) / v;
}
function best(o, v, cap = 9) {
  let ok = [], top = { w: -1, t: .9 };
  for (let t = K.tapT; t <= K.fullT + 1e-9; t += 0.01) { const h = height(t); if (h + K.standH > cap) break; const w = win(o, h, v); if (w > top.w + 1e-9) top = { w, t }; if (w >= 0.16) ok.push(t); }
  return { ...top, lo: ok[0], hi: ok.at(-1) };
}
let bad = 0;
function table() {
  console.log('hold -> height, air time, distance at 3.2 and 5.6 m/s');
  for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) { const h = height(t), T = air(h); console.log(' ', f(t), f(h), f(T), f(T * 3.2), f(T * 5.6)); }
  console.log('\nsingle obstacles: slowest / fastest speed each can be met at (lean included)');
  for (const [id, o] of Object.entries(OB)) {
    const lo = speed(o.from) * (o.from >= 390 ? 1 - LEAN : 1), hi = 5.6 * (1 + LEAN); let line = [], worst = 9;
    for (const v of [Math.min(lo, speed(390) * (1 - LEAN)), hi]) {
      const c = v + (o.rel || 0);
      if (id === 'bikes') { worst = .5; line.push(`${f(v)}: any hiccup 0.2-${f(5 / v)} s before`); }
      else if (id === 'washing') { const b = best(OB.kerb, c, o.lo); worst = Math.min(worst, b.w); line.push(`${f(v)}: ${Math.round(b.w * 1000)} ms, hold ${f(b.lo)}-${f(b.hi)}`); }
      else if (o.lo > 0) { const need = (o.w + K.bodyW) / c + (o.lo < K.standH ? K.squatIn : 0), s = K.escapeT - need; worst = Math.min(worst, s); line.push(`${f(v)}: hold ${f(need)} s, spare ${Math.round(s * 1000)} ms`); }
      else { const b = best(o, c); worst = Math.min(worst, b.w); line.push(`${f(v)}: ${Math.round(b.w * 1000)} ms, hold ${f(b.lo ?? NaN)}-${f(b.hi ?? NaN)}`); }
    }
    if (worst < 0.16) bad++;
    console.log(' ', id.padEnd(9), line.join(' | '), worst < 0.16 ? '<-- TOO TIGHT' : '');
  }
}

// ---- street generator (same rules as STORY.md section 6) ----
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const POOL = [
  ['kerb', 'bin', 'lamp'],
  ['bin', 'washing', 'bikes', 'hammock', 'lamp'],
  ['cone', 'cone', 'barrier', 'undrawnS', 'lamp+barrier'],
  ['undrawnL', 'crossout', 'bin', 'washing', 'hammock', 'lamp'],
  ['ducks', 'jogger', 'bikes', 'washing', 'kerb', 'hammock+ducks'],
];
const ENDS = [60, 170, 280, 390, 500];
const place = d => { const n = Math.floor(d / 500), r = d % 500; return { n, c: ENDS.findIndex(e => r < e) }; };
const nextHouse = d => Math.floor(d / 500) * 500 + ENDS[place(d).c];
const rise = (h, o) => air(h) / 2 - Math.sqrt(2 * Math.max(0, h - (o.pit ? 0 : o.hi)) / K.g);
function entry(id, v) { // seconds from "may start to act" to the front edge
  const o = OB[id]; if (id === 'bikes') return 0.45; if (id === 'washing') return 0.35 + 0.75 / v;
  if (o.lo > 0) return 0.30; const b = best(o, v + (o.rel || 0)); const t = Math.max(b.lo ?? .9, .1) + 0.05; return t + rise(height(t), o) + (o.echo ? 0.30 : 0.05);
}
function exit(id, v) { // seconds from the back edge to feet on the ground
  const o = OB[id]; if (id === 'bikes') return 0.1; if (id === 'washing') return 0.35;
  if (o.lo > 0) return 0.1 + air(height((o.w + K.bodyW) / v + 0.25)); 
  const h = height(0.9); return Math.max(0, air(h) - rise(h, o) - o.w / (v + (o.rel || 0)));
}
function street(seed, len) {
  const r = rng(seed), out = []; let d = 0, prev = null, last = '';
  const put = (id, x) => { const o = OB[id]; out.push({ id, o, x }); if (id === 'washing') out.push({ id: 'kerb', o: OB.kerb, x: x + 0.75 }); };
  // "gift": a kerb exactly on the first x after every house
  while (d < len) {
    const end = nextHouse(d), lead = 10;
    let x = d + speed(d) * (own(d) + 0.10) ; put('kerb', x); prev = 'kerb'; x += .3;
    for (;;) {
      const p = place(x), pool = POOL[Math.max(0, p.c)]; let pick; do pick = pool[Math.floor(r() * pool.length)]; while (pick === last && pool.length > 1 && pick !== 'cone');
      const [a, b] = pick.split('+'); const id = a === 'bin' && p.n > 0 ? 'binLying' : a;
      const v = speed(x); const gap = v * (exit(prev, v) + 0.30 + entry(id, v)) * slackK(x) * (1 + 0.25 * r());
      let nx = x + gap; const tail = OB[id].w + (b ? 6 : 0); if (nx + tail + lead > end) break;
      put(id, nx); x = nx + OB[id].w; prev = id; last = pick;
      if (b) { // loaded pair: the hiccup held under the first is the one that clears the second
        const o = OB[b], h = height((OB[id].w + .5) / v + 0.35) ; const hh = b === 'barrier' ? 2.4 : h;
        nx = x + v * (0.12 + rise(hh, o) + 0.10) + (b === 'barrier' ? 0.35 * v : 0); put(b, nx); x = nx + o.w; prev = b; }
    }
    d = end; out.push({ house: end });
  }
  return out;
}

// ---- simulation ----
const DT = 1 / 120;
function step(s, touch, obs) {
  const lean = s.lean && place(s.x).c === 4 ? 1 + LEAN * Math.sin(s.x / 9) : 1;
  s.x += speed(s.x) * lean * DT; s.t += DT;
  if (touch && !s.touch) s.hold = 0;
  if (touch) { s.hold += DT; if (s.y > 0 || s.vy > 0) s.hold = Math.min(s.hold, K.fullT); }
  let hic = 0;
  const ground = s.y <= 0 && s.vy <= 0;
  if (!touch && s.touch && s.hold >= 0) { s.queue = height(s.hold); s.hold = -1; }
  if (ground) {
    if (s.queue) { hic = s.queue; s.queue = 0; }
    else if (touch && s.hold > K.escapeT) { hic = K.hEscape; s.hold = -1; s.after = 2; s.locked = 1; }
    else if (!touch) { s.clock += DT; if (s.clock >= (s.after ? K.afterT : own(s.x))) { hic = K.hMin; if (s.after) s.after--; } }
  }
  if (hic) { s.vy = K.g * air(hic) / 2; s.clock = 0; s.hicT = s.t; s.hicX = s.x; s.n++; s.hics.push([s.t, s.x]); if (s.hics.length > 4) s.hics.shift(); }
  if (s.y > 0 || s.vy > 0) { s.y += s.vy * DT - K.g * DT * DT / 2; s.vy -= K.g * DT; if (s.y <= 0 && s.vy < 0) { s.y = 0; s.vy = 0; s.clock = 0; } }
  s.touch = touch;
  const H = touch && s.hold > K.squatIn ? K.squatH : K.standH;
  for (const q of obs) {
    if (q.house) continue; const o = q.o; let qx = q.x;
    if (o.rel) { const dist = q.x - s.x; qx = q.x; } // the jogger is placed where they will meet; approach speed handled below
    if (s.x < qx - 0.01 || s.x > qx + o.w + (o.pit ? 0 : K.bodyW)) continue;
    const cx = s.x - K.bodyW / 2;
    if (o.pit) { if (s.y <= 0 && cx > qx && cx < qx + o.w) return q.id; continue; }
    if (o.n) { for (let i = 0; i < o.n; i++) { const bx = qx + i * 0.5; if (s.x > bx && s.x - K.bodyW < bx + 0.5) {
        const h = s.hics.find(h => h[1] > qx - 5); const flat = h && s.t > h[0] + 0.15 + 0.08 * i; if (!flat && s.y < o.hi) return q.id; } } continue; }
    let base = o.lo; if (o.echo) for (const h of s.hics) { const e = s.t - h[0] - 0.6; if (h[1] > qx - 4 && e > 0 && e < air(1.9)) base = K.g * air(1.9) / 2 * e - K.g * e * e / 2; }
    const top = o.echo ? base + o.hi : o.hi;
    if (s.y < top && s.y + H > base) return q.id;
  }
  return null;
}
const fresh = x => ({ x, y: 0, vy: 0, t: 0, hold: -1, touch: false, clock: 0, queue: 0, after: 0, hics: [], n: 0, lean: 1 });
const copy = s => ({ ...s, hics: s.hics.slice() });
function near(all, x, v) { return all.filter(q => !q.house && q.x + q.o.w + 0.6 > x && q.x < x + v); }

// The bot only knows what is on screen. It tries press/hold plans, prefers those that also survive a wobble.
function plan(s, obs) {
  const seen = obs; let bestP = null;
  const tryIt = (p, h, dr) => { const c = copy(s); const t0 = c.t, end = t0 + p + h + dr; let landed = 0;
    for (let i = 0; i < 330; i++) { const t = c.t - t0; const touch = h > 0 && t >= p && t < p + h + dr; const die = step(c, touch, seen); if (die) return { live: 0, t: c.t - t0 };
      if (h > 0 && c.t > end && c.y <= 0 && c.vy <= 0 && !c.queue && ++landed > 6) break; if (h === 0 && c.t - t0 > 0.35 && c.y <= 0) break; }
    const nx = seen.find(q => q.x > c.x); return { live: 1, t: 3, room: nx ? Math.min(1.2, (nx.x - c.x) / speed(c.x)) : 1.2 }; };
  // waiting is allowed if it is safe for the next 0.35 s and something later still works
  for (let p = 0; p <= (s.touch ? 0 : 1.3); p += 0.08) for (const h of s.touch ? [0.02, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1.0] : [0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95, 1.1]) {
    const m = tryIt(p, h, 0); if (!m.live) { const sc = m.t / 100; if (!bestP || sc > bestP.sc) bestP = { sc, p, h }; continue; }
    let sc = 1 + m.room * 0.5 - p * 0.05; for (const dr of [-0.09, -0.05, 0.05, 0.09]) if (h + dr > 0.02) sc += tryIt(p, h, dr).live * 0.8;
    if (!bestP || sc > bestP.sc) bestP = { sc, p, h };
  }
  return bestP;
}
function run(seed, noise, lapse, maxD) {
  const all = street(seed, maxD + 40), r = rng(seed * 7 + 1), gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  let s = fresh(0), pl = null, T = 0, houses = 0, hi = 0;
  const houseX = all.filter(q => q.house).map(q => q.house);
  while (s.x < maxD) {
    if (houseX[hi] && s.x >= houseX[hi] - 6) { const nt = s.t; s = fresh(houseX[hi]); T += nt + 5; hi++; houses++; pl = null; } // house visit, about 5 s, no obstacles
    const vis = near(all, s.x, ahead(s.x));
    // think again when something new comes into view, also in the middle of a hold
    const newest = vis.length ? vis[vis.length - 1].x : 0;
    if (pl && newest !== pl.seen) { const b = plan(s, vis); const l = pl.l; pl = { a: s.touch ? s.t - 1 : s.t + b.p, b: s.t + (s.touch ? 0 : b.p) + Math.max(0.02, b.h + pl.e + (s.touch ? 0 : l)), seen: newest, l, e: pl.e }; }
    if (!pl && vis.length) { const b = plan(s, vis);
      const l = r() < lapse ? (r() < .5 ? -1 : 1) * 0.28 : 0; // a lapse: holds clearly too short or too long, or lets go late
      const e = noise * gauss(); pl = { a: s.t + b.p, b: s.t + b.p + Math.max(0.05, b.h + e + l), seen: newest, l, e }; }
    const touch = pl ? s.t >= pl.a && s.t < pl.b : false;
    const die = step(s, touch, all.length > 400 ? near(all, s.x, 4) : vis);
    if (die) return { d: s.x, by: die, t: T + s.t, houses };
    if (pl && s.t >= pl.b + DT) pl = null;
  }
  return { d: maxD, by: '-', t: T + s.t, houses };
}
table();
console.log('\necho cone, hiccup made s = 0.05..1.6 seconds before reaching it (o = passes)');
for (const v of [speed(170), 5.6]) for (const [nm, hh] of [['tap', .8], ['half', 1.7], ['full', 2.6]]) { let row = '';
  for (let q = 0.05; q <= 1.6; q += 0.05) { const T = air(hh), eT = air(1.9); let ok = 1; for (let t = 0; t < q + 1; t += 1 / 240) { const x = v * (t - q); if (x < 0 || x > 1.0) continue; const y = t < T ? K.g * T / 2 * t - K.g * t * t / 2 : 0, e = t - .6, c = e > 0 && e < eT ? K.g * eT / 2 * e - K.g * e * e / 2 : 0; if (y < c + .7 && y + .85 > c) ok = 0; } row += ok ? 'o' : '.'; } console.log(' ', f(v), nm.padEnd(5), row); }
const N = +process.argv[2] || 60;
for (const [nm, noise, lapse, max] of [['perfect hands', 0, 0, 1500], ['good hands', .04, .03, 1500], ['new player', .08, .10, 1500]]) {
  const R = []; for (let i = 1; i <= N; i++) R.push(run(i, noise, lapse, max)); R.sort((a, b) => a.d - b.d); const by = {}; R.forEach(q => by[q.by] = (by[q.by] || 0) + 1);
  const q = p => R[Math.min(N - 1, Math.floor(N * p))]; console.log(`\n${nm}: 25% ${f(q(.25).d, 0)} m, median ${f(q(.5).d, 0)} m / ${f(q(.5).t, 0)} s, 75% ${f(q(.75).d, 0)} m / ${f(q(.75).t, 0)} s, reached ${max} m: ${R.filter(z => z.d >= max).length}/${N}`, JSON.stringify(by));
}
let T = 0; console.log('\nclock: '); for (let d = 0, i = 0; d < 1000; d += .1) { T += .1 / speed(d); if ([60, 170, 280, 390, 500, 1000].some(e => Math.abs(e - d) < .05)) { i++; console.log(' ', f(d, 0), 'm', f(T, 1), 's walking,', f(speed(d)), 'm/s'); } }
console.log(bad ? `\n${bad} PROBLEMS` : '\nevery single obstacle: window 160 ms or more');
