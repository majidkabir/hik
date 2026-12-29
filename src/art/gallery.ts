// art.html?place=1&hik=hold&obs=bin@3,lamp@6:1&... Everything on the page comes from the address, so every scene can be shot.
import type { FallKind, FetchId, GagId, GameView, HikView, ObstacleId, ObstacleView, PickupId, PlaceId, TrickId } from '../contract';
import { createArt } from './index';
import { SIZE_G } from './far-g';
import { drawText, learn } from './lettering';
import { TEXT_KEYS, translate } from '../content/strings';
import { uiSample } from './ui-sample';

const q = new URLSearchParams(location.search), num = (k: string, d: number): number => (q.has(k) ? Number(q.get(k)) : d), str = (k: string, d = ''): string => q.get(k) ?? d;
const da = str('lang') === 'da', fa = str('lang') === 'fa'; await learn(fa ? 'fa' : 'en'); // in Persian it takes the words of the game itself
const WORDS: Record<string, [string, string]> = {
  title: ['Hik', 'Hik'], score: ['{n} m too far', '{n} m for langt'], homeWas: ['Home was {n} m away', 'Der var {n} m hjem'], recordLine: ['You got to here', 'Hertil nåede du'], newBest: ['Further than ever', 'Længere væk end nogensinde'], lastLine: ['You sat here', 'Her sad du sidst'], sittingLine: ['Best this sitting', 'Omgangens rekord'], place1: ['Our street', 'Vores vej'], place2: ['Nearly our street', 'Næsten vores vej'], place3: ["The hat's family", 'Hattens familie'], place4: ['The margin', 'Margenen'], place5: ['Tomorrow', 'I morgen'],
  wordBin: ['BIN', 'SKRALD'], wordLamp: ['LAMP', 'LYGTE'], wordKerb: ['KERB', 'KANT'], wordWashing: ['WASHING', 'VASKETØJ'], wordHammock: ['PREBEN', 'PREBEN'], noteUndrawn: ['remember pavement', 'husk fortov'], noteWho: ['who is this?', 'hvem er det her?'], joggerSays: ['Morning!', 'Godmorgen!'], doormat: ['WELCOME', 'VELKOMMEN'], booSheet: ['BOO', 'BØH'], cured: ["They've gone.", 'Det gik over.'],
  nextDoor: ['Next door.', 'Inde ved siden af.'],
  binOut: ['Someone has to put the bin out.', 'Skraldet skal jo ud.'], thereYouAre: ['There you are.', 'Der er du jo.'], 'wish.lid': ['Say hello to a bin. From above.', 'Hils på en skraldespand. Ovenfra.'], 'wish.closer': ['Come a bit closer. 60 cm is fine.', 'Kom lidt tættere på. 60 cm er fint.'], 'wish.milk': ['Milk.', 'Mælk.'], 'wish.near': ['Come home with your trousers in one piece. 10 cm is enough.', 'Pas på bukserne. 10 cm er nok.'], 'wish.pencil': ['A new red pencil. The artist keeps borrowing mine.', 'En ny rød blyant. Tegneren låner altid min.'], 'wish.far': ['Bread. From the good baker. She is quite far away.', 'Brød. Fra den gode bager. Det er lidt langt.'], 'wish.justYou': ['Nothing else. Just you.', 'Ikke mere. Bare dig.'],
  fromDoor: ['{n} cm from the door', '{n} cm fra døren'], sorry: ["Sorry I'm late.", 'Undskyld, det blev lidt sent.'], 'fall.lamp.2': ['The lamp post bowed. I should have bowed too.', 'Lygtepælen bukkede. Det skulle jeg også have gjort.'], 'fall.bin.1': ['I got talking to a bin.', 'Jeg faldt i snak med en skraldespand.'], 'fall.undrawn.2': ["I have fallen out of the drawing. It's quiet here.", 'Jeg er faldet ud af tegningen. Her er meget stille.'],
  'miss.overRoof': ['You went over me. I was the one with the light on.', 'Du røg lige hen over mig. Det var mig med lys i.'], 'miss.spoon': ['That was a spoon.', 'Det var en ske.'], again: ['Again', 'Igen'], noteList: ['milk, liver pâté, a new red pencil', 'mælk, leverpostej, en ny rød blyant'], shoved: ["Sorry. I'll stand over there.", 'Undskyld. Jeg stiller mig derover.'],
};
const tr = (k: string, v?: Record<string, string | number>): string => fa ? translate('fa', k, v) : (WORDS[k]?.[da ? 1 : 0] ?? k).replace(/\{(\w+)\}/g, (_, n: string) => String(v?.[n] ?? '?'));

const HIK: Record<string, Partial<HikView>> = {
  walk: {}, feel: { due: 0.19 }, felt: { due: 0.44 }, feels: { due: 0.33 }, hold: { holding: true, hold: 0.45, hitH: 0.6 }, holdfull: { holding: true, hold: 0.9, hitH: 0.6 }, strain: { holding: true, hold: 1.25, strain: 0.85, hitH: 0.6 }, up: { mode: 'air', airT: 0.12, y: 0.6, vy: 6, sinceHic: 0.08 }, top: { mode: 'air', airT: 0.5, y: 1.7, vy: 0 }, down: { mode: 'air', airT: 0.8, y: 0.8, vy: -6 },
  slip: { mode: 'air', airT: 0.4, y: 1.3, vy: 1, spin: 2.2 }, near: { hatOff: 0.4 }, cured: { mode: 'cured' }, stumble: { stumble: 0.5 }, sit: { mode: 'sit' }, asleep: { mode: 'asleep' }, sandwich: { sandwich: true },
};
const SIZE: Record<ObstacleId, [number, number, number]> = { ...SIZE_G, kerb: [0.3, 0, 0.2], bin: [0.7, 0, 1], lamp: [0.6, 0.7, 9], washing: [1.8, 2, 3.1], bikes: [3, 0, 1], hammock: [2.4, 1.05, 1.7], undrawn: [1.2, 0, 0], cone: [0.5, 0, 0.7], barrier: [0.3, 0, 1.6], crossout: [0.9, 0, 1.5], ducks: [2, 0, 0.35], jogger: [0.5, 0, 1.25], cat: [0.5, 0, 0.25], sprinkler: [1, 0, 0.3], skateboard: [0.8, 0, 0.12], pigeons: [1.6, 0, 0.3], dog: [0.4, 0, 0.3], mattress: [1.9, 0, 0.34], football: [1.1, 0, 0.95], puddle: [1.4, 0, 0.05], cyclist: [1.75, 0, 1.75], yawn: [0.65, 0, 1.75], hose: [2.2, 0, 0.34], parrot: [0.9, 0, 0.3], cement: [2, 0, 0.05], newspaper: [0.6, 0, 0.3], squeak: [0.46, 0, 0.32], mower: [0.6, 0, 0.5], letterbox: [0.46, 0, 1.2], leaves: [1.2, 0, 0.8], kite: [1.75, 0.66, 0.9], cure: [2.4, 0.7, 5], gate: [1.2, 0, 2.4], pram: [1.05, 0, 1.05], trolley: [0.95, 0, 0.8], crossing: [2.05, 0, 0.8], seesaw: [2.6, 0, 0.84], flowers: [1.6, 0, 0.78], watchman: [1.4, 0, 0.55], sofa: [2.6, 0, 1.3], lead: [2.1, 0, 1.25], alarm: [2.3, 0, 1.2], beachball: [0.6, 0, 0.6], boom: [2.65, 0.74, 0.88], trampoline: [1.6, 0, 0.5], balloons: [0.5, 0, 0.3], underpass: [1.5, 0, 2.6], bags: [0.7, 0, 1.6], scaffold: [10, 0, 1.5], stairs: [3.6, 0, 0.18], blower: [4.8, 0, 1.5], scooters: [0.75, 0, 0.55], bucket: [2.1, 0.69, 3.2], geese: [2.1, 0, 0.5], photo: [1.1, 0, 1.8], duckling: [0.3, 0, 0.26], garage: [1.3, 0.7, 2.5], drone: [0.8, 1.75, 2.6], bus: [5.2, 0, 2.5], otherhik: [0.5, 0, 1.35], paperboy: [1.3, 0, 1.3], steam: [0.7, 0, 0.5], swing: [1.8, 0, 2.2], gnomes: [3, 0, 0.95], fog: [2.4, 0, 1.4], statue: [0.7, 0, 1], lampsabed: [2.4, 0, 0.55], moon: [1.3, 0.7, 2], hand: [0.7, 0, 1], everything: [3, 0, 3], preben: [1.6, 0, 3.5], desk: [1.4, 0, 0.9], eraser: [1, 0, 2.1], joggerwalks: [0.5, 0, 1.15], house: [6.2, 0, 3.9], scarecrow: [0.5, 0, 2.2], musician: [0.9, 0, 1.85], owl: [0.5, 0, 2.3], cold: [1.4, 0, 2.7], zebra: [2.8, 0, 1.6], gum: [0.3, 0, 0.07], queue: [3.5, 0, 1.6], neon: [3.6, 0, 3.3], marathon: [1.7, 0, 1.25], arcade: [10, 0, 3.3], walkway: [8, 0, 0.12], carpet: [12, 0, 0.3], plank: [4, 0, 0.05], bubble: [1.5, 0, 1.5], band: [0.8, 0, 1.5], fountain: [3.2, 0, 1], castle: [3.6, 0, 0.5], feather: [0.9, 0, 0.3], revolving: [1.7, 0, 2.4], springs: [0.66, 0, 0.4], followers: [0.65, 0, 0.7], icecream: [3.4, 0, 2.95], wind: [0.4, 0, 2.9], skates: [0.8, 0, 0.33], drum: [3.2, 0, 0.52], roofs: [3.9, 0, 1.35], film: [4.3, 0, 2.5] };

function make(t: number): GameView {
  const camX = num('x', 20) + (str('play') === 'door' ? Math.max(0, num('at', 0) + t - 1.2) * 3.6 + Math.min(1.2, Math.max(0, num('at', 0) + t)) * 4.25 + Math.min(0, num('at', 0) + t) * 3 : 0) + (q.has('run') ? t * 3.6 : 0), streetW = num('w', q.has('play') ? 5.9 : 7.5), hx = camX + streetW * (q.has('play') || q.has('near14') ? 0.14 : 0.2), name = str('hik', 'walk');
  const fk = str('fall') as FallKind, night = num('night', 1);
  const hik: HikView = { x: hx + num('dx', 0), y: 0, vy: 0, speed: 3.4, mode: 'walk', holding: false, hold: 0, holdLimit: 1.35, strain: 0, hitH: 0.85, stride: num('stride', 1) + (q.has('run') ? t * 9 : 0), airT: 0, spin: 0, sinceHic: 9, sinceLand: 9, slope: num('slope', 0), hatOff: 0, sandwich: false, safe: 0, ...HIK[name] };
  const ft = num('ft', 0.2) + t; if (fk) { hik.mode = ft > 3 ? 'sit' : ft > 0.9 && fk !== 'woken' ? 'sit' : 'fall'; hik.fall = { kind: fk, t: ft, by: (str('by', 'bin') as ObstacleId) }; if (fk === 'bonk' || fk === 'woken') hik.y = Math.max(0, num('fy', fk === 'woken' ? 0.3 : 0) * (1 - Math.max(0, ft - 0.12) * 5)); }
  if (q.has('due')) { const d = num('due', 0.5) - t; hik.due = d >= 0 && d < 0.6 ? d : undefined; if (d < 0) Object.assign(hik, { mode: 'air', airT: Math.min(1, -d / 0.52), y: Math.max(0, 3.1 * -d - 12 * d * d * 0.5), vy: 3.1 + 12 * d, sinceHic: -d }); } // due=0.5: so long until his own hiccup; a strip runs through it
  const obstacles: ObstacleView[] = str('obs').split(',').filter(Boolean).map((s, i) => { // id@distance:act+flags. g ghost, q wet, w word, s asleep, a aside, y in the air, W wide, n narrow (the ducks with two children), p plank, h shoved
    const m = /^(\w+)@([-\d.]+)(?::([\d.]+))?(?:[ +](\w+))?$/.exec(s)!, id = m[1] as ObstacleId, f = m[4] ?? '', [w, lo, hi] = SIZE[id], wide = f.includes('W') ? 2 : 1;
    const o: ObstacleView = { key: i + 3, id, x: hx + Number(m[2]), w: w * wide, lo: id === 'lamp' ? lerp(2.6, 0.7, Number(m[3] ?? 0)) : lo, hi, t: num('t', 0.4) + t, act: Number(m[3] ?? 0) };
    if (id === 'bikes') o.fallen = Array.from({ length: 6 }, (_, j) => Math.min(1, Math.max(0, Number(m[3] ?? 0) * 7 - j)));
    if (f.includes('g')) o.ghost = 0.9; if (f.includes('q')) o.wet = true; if (f.includes('w')) o.word = true; if (f.includes('s')) { o.asleep = true; o.w = 1.1; o.hi = 0.7 + 0.3 * o.act; } if (f.includes('a')) o.aside = 1; if (f.includes('p')) o.plank = true; if (f.includes('n')) o.w = 1.2; if (f.includes('h')) o.shoved = 0.5; if (f.includes('y')) { o.y = 1.3; o.act = 1; }
    if (id === 'sprinkler') { o.beat = (Number(m[3] ?? 0) + t) % 2; o.act = o.beat < 1 ? 1 : 0; } if (f.includes('F')) o.flat = Math.min(1, (Number(m[3] ?? 1) + t) / 0.25); if (f.includes('O')) { o.off = Number(m[3] ?? 0) + t; o.act = 0; o.x += Math.max(0, o.off - 0.15) * 9; } if (f.includes('S')) { o.sat = Number(m[3] ?? 0) + t; o.off = 2; o.act = 0; } if (f.includes('U')) o.y = 0.34; // version 1.4: knocked flat, a cat that is off, a cat that sits, and sits on something
    return o;
  });
  const v: GameView = {
    t: num('t', 1) + t, dist: camX, night, place: num('place', 1) as PlaceId, placeBlend: num('blend', 0), tricks: str('tricks').split(',').filter(Boolean) as TrickId[], camX, streetW, hik, obstacles,
    pickups: str('pick').split(',').filter(Boolean).map((s, i) => { const [id, d, y, k] = s.split('@'); return { key: i + 50, id: 'water' as const, ...(['water', 'boo', 'sandwich'].includes(id!) ? { id: id as PickupId } : { fetch: id as FetchId }), x: hx + Number(d), y: Number(y ?? 1), t: 1, taken: Number(k ?? 0) }; }),
    marks: str('marks').split(',').filter(Boolean).map((s) => { const [k, d, z] = s.split('@'); return { kind: k as 'x', x: hx + Number(d), strength: Number(z ?? 1), sleepy: q.has('sleepy'), bump: q.has('bump') }; }),
    tonight: (str('tonight') || undefined) as GameView['tonight'], sights: str('sight').split(',').filter(Boolean).map((q0) => { const [id, d, h] = q0.split('@'); return { id: id as 'cat', x: camX - Number(d || 6), t: 1.2 + t, hic: h ? Number(h) + t : undefined }; }), texts: [], boo: num('boo', 0), hitStop: num('hit', fk ? ft : -1), slopeAt: (x) => (q.has('lean') ? 0.35 * Math.cos(x / 3) : 0), seed: 5, missed: 3,
  };
  if (q.has('near')) v.nears = [{ x: hx + num('near', 1), y: num('ny', 1), cm: num('cm', 4), t: num('nt', 0.4) + t }].filter((n) => n.t >= 0 && n.t < 1.3);
  if (q.has('deja')) v.dejaVu = { x: camX - 0.5, period: num('deja', 4) }; if (q.has('thumb')) v.thumb = { x: hx + 1.2, xEnd: hx + 3.8, down: str('thumb') === 'down' };
  if (q.has('text')) v.texts = str('text').split('|').map((s) => { const [style, key, d, n] = s.split('@'); return { key, style: style as 'title', x: hx + Number(d) - (q.has('record') || q.has('passed') ? 3.4 * t : 0), t: num('tt', 9), vars: { n: n ?? 212 } }; });
  // Version 1.3. record=0.2: he crossed his record line so long ago (negative: it is still ahead). passed=0.1: the same for the chalk given with text=last@lastLine@0. mile=0.3: 500 m (the art remembers the picture before, so give pre=0.5 too, or a strip)
  if (q.has('record')) { const s = num('record', 0) + t; v.texts.push({ key: 'recordLine', style: 'record', x: hx - 3.4 * s, t: 9, passed: s >= 0 ? s : undefined }); v.best = Math.floor(hx - 3.4 * s); }
  if (q.has('passed')) for (const c of v.texts) if (c.style === 'last' || c.style === 'sitting') { c.x -= 3.4 * num('passed', 0); if (num('passed', 0) + t >= 0) c.passed = num('passed', 0) + t; }
  if (q.has('mile')) { const s = num('mile', 0) + t, d = 500 + 3.4 * s - (hx - camX); v.camX = d; v.dist = d + (hx - camX); v.hik.x = v.dist; for (const ob of v.obstacles) ob.x += d - camX; v.night = 2; }
  if (q.has('nd')) { v.nextDoor = num('nd', 0) + t; v.boo = 1; v.house = { x: hx + 0.55, gag: 'overRoof', phase: 'waiting', p: 0 }; }
  if (q.has('play') && str('play') !== 'door') pretend(v, num('at', 0) + t, str('play'));
  if (q.has('rare')) { const [id, d, ph, tt] = str('rare').split('@'); v.rare = { id: id as 'late', x: v.hik.x + Number(d || 0), t: Number(tt || 0) + t, phase: (ph || undefined) as 'up' }; }
  if (q.has('end')) { // end=homing@0.3 / lock@2 / in@1 / dark@5 / hic@1 / out@2 (the metres of the key for homing), and a strip goes on from there through what follows
    const [ph, a] = str('end').split('@') as [string, string], LONG: Record<string, number> = { lock: num('held', 5), in: 4.4, dark: 17, hic: 6, out: 9 }, order = ['lock', 'in', 'dark', 'hic', 'out'] as const; let phase = ph as 'lock', s = Number(a ?? 0) + t; if (ph !== 'homing') while (s > LONG[phase]! && phase !== ('out' as string)) { s -= LONG[phase]!; phase = order[order.indexOf(phase) + 1] as 'lock'; }
    const cm = ph === 'homing' ? Math.max(0, Number(a) * 100 - 30 * t) : 0; v.camX = hx - 0.14 * 8; v.streetW = 8; v.house = { x: hx + 0.45 + cm / 100, gag: 'overRoof', phase: 'approach', p: 0.98, keyCm: cm, ready: num('ready', 7), sock: q.has('sock') || undefined }; v.camX += 0; hik.mode = 'visit'; hik.speed = 0; hik.shoes = q.has('sock') || undefined;
    if (ph === 'homing') { hik.speed = 0.7; hik.stride = 1 + t * 3; hik.holding = true; hik.hold = 0.6 + t; hik.homing = true; } else { hik.holding = phase === 'lock'; hik.hold = 2; v.home = { phase, t: s, held: num('held', 5) }; }
  }
  if (q.has('mem')) v.remembers = Object.fromEntries(str('mem').split(',').map((k) => k.split('@') as [string, string]).map(([k, x]) => [k, x ?? true])); if (q.has('wish')) v.wished = { id: str('wish') as 'lid', t: num('wt', 0.9) + t }; if (q.has('list')) v.wishes = str('list').split(',').map((k) => ({ id: k.replace(/[!*]/g, '') as 'lid', done: k.includes('!') || undefined, fresh: k.includes('*') || undefined }));
  if (q.has('hats')) v.hik.hats = Math.max(v.hik.hats ?? 0, num('hats', 0)); if (q.has('lost') && num('at', 0) + t > num('lost', 0.2)) v.hik.hats = num('hats', 1) - 1;
  const gag = str('gag') as GagId;
  if (gag) {
    const T = num('at', 0) + t, door = str('play') === 'door', ph = (door ? (T < 0 ? 'approach' : T < 0.35 ? 'turn' : T < 2.6 ? 'tag' : 'done') : str('phase', 'approach')) as 'approach' | 'waiting' | 'turn' | 'tag' | 'done' | 'behind', p = door ? (T < 0 ? Math.max(0, 1 + T / 2.2) : T < 0.35 ? T / 0.35 : (T - 0.35) / 2.25) : num('p', 0.5), s = ph === 'turn' ? p * 0.35 : ph === 'tag' ? 0.35 + p * 2.25 : 0, f = Math.min(1, s / 1.2), over = s > 0 || ph === 'turn', cm = 700 * (1 - p) * (1 - p) + 100 * (1 - p) + 3; // same clock as src/core/tuning.ts
    const path = ['doormat', 'houseHasIt', 'otherSide'].includes(gag) ? 0 : gag === 'straightThrough' ? 0.9 : 5, rel = ph === 'behind' ? -14 : ph === 'waiting' ? -7 : over ? lerp(-0.6, 4.5, f) + Math.max(0, s - 1.2) * 3.6 : -0.45 - cm / 100;
    v.house = { x: hx - rel, gag, phase: ph, p, keyCm: ph === 'approach' ? cm : undefined, resultCm: over ? 11 : undefined };
    v.hik = { ...hik, mode: over ? (f < 1 ? 'visit' : 'walk') : 'visit', x: hx, y: f > 0 && f < 1 ? 4 * path * f * (1 - f) : 0, vy: over ? (0.5 - f) * 30 : 0, airT: f, sinceHic: over ? s : 9 };
    if (ph !== 'behind') v.camX = Math.max(hx - streetW * 0.62, Math.min(hx - streetW * 0.12, v.house.x - 2));
  }
  for (const k of ['ready', 'climb', 'clap'] as const) if (q.has(k) && v.house) v.house[k] = num(k, 0) + (k === 'clap' ? t : 0); if (q.has('sock') && v.house) v.house.sock = v.hik.shoes = true; if (q.has('carry')) v.hik.carry = str('carry') as 'milk'; if (q.has('took') && v.house) v.house.took = { id: str('took') as 'milk', t: num('tk', 1) + t };
  return v;
}
// Wave 1 without the rules: play=ride (n lids in a row, thing=bin / barrier / cone / asleep), fly (up=3.4), hold (still from 1.15 s), shout (a lamp starts). `at` is seconds; ride: 0 is the first lid
function pretend(v: GameView, t: number, what: string): void {
  const h = v.hik, V = h.speed, G = 24, x0 = h.x, move = (dt: number): void => { h.x = x0 + V * dt; v.camX += V * dt; h.stride = 1 + dt * 9.4; };
  const fly = (up: number, y0: number, s: number): boolean => { const u = Math.sqrt(2 * G * up), T = (u + Math.sqrt(u * u + 2 * G * y0)) / G; h.sinceHic = s; if (s > T) { h.sinceLand = s - T; return false; } h.mode = 'air'; h.y = y0 + u * s - 12 * s * s; h.vy = u - G * s; h.airT = s / T; return true; };
  if (what === 'ride') {
    const n = num('n', 3), id = str('thing', 'bin'), real = (id === 'asleep' ? 'bin' : id) as ObstacleId, [w, , hi0] = SIZE[real], hi = id === 'asleep' ? 0.7 : hi0, beat = 2 * Math.sqrt(1.6 / G); move(t);
    const k = Math.min(n - 1, Math.floor(t / beat)); if (t < 0) fly(1.7, 0, t + (Math.sqrt(3.4 * G) + Math.sqrt(3.4 * G - 2 * G * hi)) / G); else fly(0.8, hi, t - k * beat);
    v.lids = []; h.hats = 0;
    for (let i = 0; i < n; i++) { const s = t - i * beat, x = x0 + i * beat * V, took = real === 'cone' && i < 3 && s >= 0; v.obstacles.push({ key: 20 + i, id: real, x: x - w * 0.45, w: id === 'asleep' ? 1.1 : w, lo: 0, hi, t: num('t', 0.4) + t, act: 0, asleep: id === 'asleep' || undefined, squash: s >= 0 && s < 0.45 ? 1 - s / 0.45 : undefined, gone: took || undefined }); if (s >= 0 && s < 1.2) v.lids.push({ x, y: hi, n: i + 1, t: s }); if (took) h.hats++; }
    if (t < 0 && q.has('o')) v.marks.push({ kind: 'o', x: x0, y: hi, strength: 1, big: q.has('big') || undefined });
  } else if (what === 'fly') { move(t); if (t > 0) fly(num('up', 3.4), 0, t); else { h.holding = true; h.hold = 1.25 + t; h.big = h.hold >= 1.15; h.strain = Math.max(0, (h.hold - 0.9) / 0.45); h.hitH = 0.6; } }
  else if (what === 'hold') { move(t); h.holding = true; h.hold = t; h.strain = Math.max(0, (t - 0.9) / 0.45); h.big = t >= 1.15; h.hitH = 0.6; v.marks.push({ kind: 'o', x: h.x + 3, strength: 1, big: h.big }, { kind: 'x', x: h.x + (1.35 - t) * V, strength: 1 }); }
  else if (what === 'shout') { move(t); fly(1.6, 0, t); const s = t < 1.4 ? 1 - t / 1.4 : 0, near = Math.max(0, Math.min(1, (4.2 - (x0 + 2.4 - h.x)) / 1.2)); v.obstacles.push({ key: 9, id: 'lamp', x: x0 + 2.4, w: 0.6, lo: lerp(2.6, 0.7, near), hi: 9, t, act: near, startled: s || undefined }); }
  else if (what === 'walk') move(t);
  else if (what === 'bed') { v.obstacles.push({ key: 5, id: 'hammock', x: x0 - 0.9, w: 2.4, lo: 1.05, hi: 1.7, t, act: 0, guest: t > 0 && t < 0.5 ? t * 2 : undefined, squash: t >= 0.5 && t < 0.9 ? 1 - (t - 0.5) / 0.4 : undefined }); if (t < 0) fly(2.6, 0, 0.75 + t); else if (t < 0.5) { h.inBed = t * 2; h.y = 1.2; } else { h.x += (t - 0.5) * V; v.camX += (t - 0.5) * V; fly(3, 1.2, t - 0.5); v.lids = [{ x: x0, y: 1.2, n: 1, t: t - 0.5 }]; } }
}
function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }

const stage = document.getElementById('stage')!, w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, cv = document.createElement('canvas'), win = window as unknown as { ready: boolean; ms: number };
cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; stage.append(cv);
const ctx = cv.getContext('2d')!, art = createArt();
if (q.has('ui')) { cv.remove(); uiSample(str('ui'), art, stage); void document.fonts.ready.then(() => { win.ready = true; }); }
else if (q.has('write')) { // write=fall.*|miss.spoon|any words&size=18&weight=0.12&wide=300: texts under each other, as large as they are read
  const keys = str('write').split('|').flatMap((k) => (k.endsWith('*') ? TEXT_KEYS.filter((t) => t.startsWith(k.slice(0, -1))) : [k])), size = num('size', 18), o = { weight: num('weight', 0.12), maxWidth: num('wide', w - 24), lineHeight: 1.05, reveal: num('reveal', 1) }; ctx.scale(dpr, dpr); ctx.fillStyle = '#fffdf4'; ctx.fillRect(0, 0, w, h); let y = 6;
  for (const k of keys) { y += drawText(ctx, translate(fa ? 'fa' : da ? 'da' : 'en', k, { n: 212 }), 12, y + size * 0.86, size, { ...o, box: o.maxWidth, seed: k.length }).height + size * 0.35; } win.ready = true;
} else if (q.has('stickers')) {
  const ids = str('stickers').split(','), s = num('size', 96), per = Math.floor(w / (s + 10)); ctx.scale(dpr, dpr); ctx.fillStyle = '#dfe9f2'; ctx.fillRect(0, 0, w, h);
  ids.forEach((id, i) => { ctx.save(); ctx.translate(6 + (i % per) * (s + 10), 6 + Math.floor(i / per) * (s + 26)); art.sticker(ctx, id, s); ctx.restore(); drawText(ctx, id, 8 + (i % per) * (s + 10), 20 + s + Math.floor(i / per) * (s + 26), 13); });
  win.ready = true;
} else {
  const safeTop = num('safe', h > 800 ? 47 : 20), o = { w, h, safeTop, safeBottom: h > 800 ? 34 : 0, calm: q.has('calm'), lang: fa ? 'fa' as const : da ? 'da' as const : 'en' as const, tr };
  art.resize(w, h, dpr);
  const draw = (t: number): void => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); art.render(ctx, make(t), o); };
  if (q.has('run')) { const loop = (ms: number): void => { draw(ms / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); win.ready = true; }
  else if (q.has('bench')) { // two numbers: the drawing code alone, and with the pixels filled by the processor (no graphics chip here)
    draw(0); q.set('run', '1'); const n = 200, one = (flush: boolean): [number, number] => { let worst = 0, sum = 0; for (let i = 0; i < n; i++) { const b = performance.now(); draw(i / 60); const e = performance.now() - b; if (flush) ctx.getImageData(0, 0, 1, 1); const m = flush ? performance.now() - b : e; if (i > 5) { worst = Math.max(worst, m); sum += m; } if (!flush && i % 10 === 9) ctx.getImageData(0, 0, 1, 1); } return [sum / (n - 6), worst]; };
    const [c, cw] = one(false), [f, fw] = one(true); win.ms = c; console.log(`bench ${location.search}: code ${c.toFixed(2)} ms (worst ${cw.toFixed(1)}), with software fill ${f.toFixed(1)} ms (worst ${fw.toFixed(1)})`); win.ready = true;
  }
  else if (q.has('strip')) { // strip=8&gap=0.04&near=200,240: a film strip, in one picture. near: a window of that size that follows him
    const n = num('strip', 8), gap = num('gap', 0.04), [nw, nh] = str('near', '200,240').split(',').map(Number), cols = num('cols', Math.floor(w / (nw + 4))), big = document.createElement('canvas'), z = num('zoom', 1), W0 = 390, H0 = 844; big.width = w * dpr; big.height = h * dpr; const g = big.getContext('2d')!; cv.width = W0 * z * dpr; cv.height = H0 * z * dpr; art.resize(W0, H0, dpr * z);
    for (let i = 0; i < n; i++) { const v = make(i * gap); ctx.setTransform(dpr * z, 0, 0, dpr * z, 0, 0); art.render(ctx, v, { ...o, w: W0, h: H0, safeTop: 47, safeBottom: 34 }); const X = Math.max(0, ((v.hik.x - v.camX) * W0) / v.streetW - nw * num('left', 0.4) / z), Y = H0 * 0.715 - nh / z + num('below', 22); g.drawImage(cv, X * z * dpr, Y * z * dpr, nw * dpr, nh * dpr, (i % cols) * (nw + 4) * dpr, Math.floor(i / cols) * (nh + 4) * dpr, nw * dpr, nh * dpr); }
    cv.replaceWith(big); big.style.width = w + 'px'; win.ready = true;
  }
  else { for (let s = -num('pre', 0); s < 0; s += 1 / 30) draw(s); draw(0); win.ready = true; }
}
