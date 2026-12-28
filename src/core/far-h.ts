// Band H of the further things (3570 to 3990 m, things-100.md 74 to 80, for masters): what each of them does. The numbers are at the end of tuning.ts.
import { sin } from './exact';
import type { Follower, GameView, ObstacleView } from '../contract';
import { gusts, wheelsAt } from './band-h';
import type { Live } from './live';
import { clamp, isLoud, ownEvery, upSpeed } from './physics';
import type { Run, Session } from './run';
import { did, note } from './step';
import { forget } from './body';
import { camera } from './camera';
import { isPit } from './things';
import { BODY, DRUM, FILM, FOLLOWERS, ICE, ROOFS, WIND, SKATES, SOFT, STEP } from './tuning';

export const TRAIN: readonly Follower[] = ['cat', 'duckling', 'snail'];
/** Who walks behind him, and how many he has got past without waking anybody. */
export interface Train { who: number; quiet: number; loud: boolean; joined: number[]; helped: number[]; warned?: number }

/** A hiccup has been heard: was it a loud one, and was it on a note of the ice-cream van? */
export function heardH(run: Run, s: Session, height: number): void {
  const set = isLoud(height) && !run.cut && !run.fallen ? run.live.find(q => q.id === 'film' && !q.away && inScene(q, run.body.x)) : undefined;
  if (set) { set.caught = 0; run.cut = { t: 0, q: set }; did(run, s, set, 'spoiled'); }
  const van = run.live.find(q => q.id === 'icecream' && q.caught !== undefined && q.off === undefined);
  if (van) { const i = Math.round((van.caught! - ICE.first) / ICE.beat), bit = 1 << i; if (i >= 0 && i < ICE.notes && Math.abs(van.caught! - ICE.first - i * ICE.beat) <= ICE.near && !((van.hits ?? 0) & bit)) { van.hits = (van.hits ?? 0) | bit; run.sprinkles = Math.max(run.sprinkles ?? 0, onNotes(van.hits)); s.emit({ type: 'thing', id: van.id, what: 'hit' }); } }
  if (run.train && isLoud(height)) run.train.loud = true;
}
/** He has got past something. Three of them running without a loud one, and somebody walks behind him. */
export function passedH(run: Run, s: Session, q: Live): void {
  const t = run.train;
  if (q.id === 'followers' && !q.away) { run.train ??= { who: 0, quiet: 0, loud: false, joined: [], helped: [] }; did(run, s, q, 'sees'); return; }
  if (!t || q.away || q.id === 'kerb' || SOFT.includes(q.id)) return; // only what could have stopped him counts
  t.quiet = t.loud ? 0 : t.quiet + 1; t.loud = false;
  if (t.quiet < FOLLOWERS.quiet || t.who >= TRAIN.length) return;
  t.quiet = 0; t.joined[t.who] = 0; t.helped[t.who] = 9; s.emit({ type: 'thing', id: 'followers', what: TRAIN[t.who]! }); t.who++;
  note(run, 'followers');
}
const onNotes = (hits: number): number => [0, 1, 2, 3].filter(i => hits & (1 << i)).length;
/** The ice-cream van rolls along beside him and plays its four notes. */
function stepVan(run: Run, s: Session): void {
  const b = run.body;
  for (const q of run.live) if (q.id === 'icecream' && !q.away) {
    if (q.caught === undefined) { if (q.x - b.x - BODY.half <= ICE.from && !(run.visit && !run.visit.landed)) { q.caught = 0; did(run, s, q, 'comes'); } continue; }
    if (q.off !== undefined) continue;
    const was = noteAt(q.caught).note; q.caught += STEP; const { note: now, over } = noteAt(q.caught);
    q.x += run.street.speed(b.x) * ICE.rolls * STEP; q.act += run.street.speed(b.x) * ICE.rolls * STEP / 0.22;
    if (now !== undefined && now !== was) s.emit({ type: 'thing', id: q.id, what: `note${now}` });
    if (!over) continue;
    q.off = 0; if (onNotes(q.hits ?? 0) === ICE.notes) { if (b.flying) b.head = -ownEvery(b.x); else b.clock = -ownEvery(b.x); s.emit({ type: 'thing', id: q.id, what: 'all' }); } note(run, q.id);
  }
}
/** Which of its notes sounds, so long after it began, and how far through its beat. */
export function noteAt(since: number): { note?: 0 | 1 | 2 | 3; beat: number; over: boolean } {
  const u = (since - ICE.first) / ICE.beat, i = Math.floor(u);
  return { note: u >= 0 && i < ICE.notes ? i as 0 | 1 | 2 | 3 : undefined, beat: u >= 0 ? u - i : 0, over: since >= ICE.first + (ICE.notes - 1) * ICE.beat + ICE.ends };
}
/** The wind: he is in it, it turns, and he is out of it. Whatever stops him in there, it was the wind. */
function stepGusts(run: Run, s: Session): void {
  const b = run.body;
  for (const q of run.live) if (q.id === 'wind' && !q.away && q.off === undefined) {
    const [one, two] = gusts(q), at = b.x < one![0] ? 0 : b.x < one![1] ? 1 : b.x < two![0] ? 2 : b.x < two![1] ? 3 : 4;
    if (at && run.blame?.id === q.id) run.blame.t = run.t;
    if (at === (q.act ?? 0)) continue;
    q.act = at;
    if (at === 1) did(run, s, q, 'blows'); if (at === 3) { s.emit({ type: 'thing', id: q.id, what: 'turns' }); run.blame = { id: q.id, t: run.t }; }
    if (at === 4) { q.off = 0; note(run, q.id); }
  }
}
/** Two poles, and what the wind carries along. `q` as it is drawn, for each of them. */
export function windViews(real: ObstacleView, q: Live, x: number): ObstacleView[] {
  return gusts(q).flatMap(([a, b, part], i) => { const blows = part > 1 ? 1 : -1; return [{ ...real, key: q.key + i * 0.25, x: a, act: 0, gale: { blows, turn: i && x < a ? clamp(1 - (a - x) / WIND.dead) : 0 } }, { ...real, key: q.key + 0.1 + i * 0.25, x: a, w: b - a, act: 0, gale: { blows, len: b - a } }]; });
}
/** The roller skates: he has them on for as long as the street says, and then they go on without him. */
function stepSkates(run: Run, s: Session): void {
  const b = run.body, had = b.wheels; b.wheels = wheelsAt(run.live, b.x) || undefined;
  for (const q of run.live) if (q.id === 'skates' && !q.away) {
    if (q.off !== undefined) { q.off += STEP; continue; }
    const on = b.x >= q.x && b.x < q.x + SKATES.long;
    if (on && !q.called) { q.called = true; q.act = 1; did(run, s, q, 'on'); }
    if (on && run.blame?.id === q.id) run.blame.t = run.t;
    if (q.called && !on) { q.off = 0; q.act = 0; s.emit({ type: 'thing', id: q.id, what: 'off' }); note(run, q.id); }
  }
  if (b.wheels && b.sinceLand === 0 && had && !b.flying) s.emit({ type: 'thing', id: 'skates', what: 'land' });
}
/** For whoever draws them on his feet: how far they have rolled, and how much of the way is left. */
export function wheelsView(run: Run, x: number): GameView['hik']['wheels'] {
  const q = run.body.wheels ? run.live.find(o => o.id === 'skates' && x >= o.x - 0.2 && x < o.x + SKATES.long + 0.2) : undefined;
  return q && { roll: x - q.x, left: clamp(1 - (x - q.x) / SKATES.long) };
}
/** The big drum: what each beat of it was, and that it has thrown him on. */
function stepBeats(run: Run, s: Session): void {
  const b = run.body, d = b.drum;
  for (const q of run.live) if (q.id === 'drum' && q.harmless && !q.away && q.off === undefined) {
    if (q.sat !== undefined) q.sat += STEP;
    if (run.blame?.id === q.id) run.blame.t = run.t;
    if (d && d.x === q.x) { if (d.level > (q.hits ?? 0) && d.next <= q.act) s.emit({ type: 'thing', id: q.id, what: 'late' }); q.hits = d.level; if (d.next > q.act && q.called) { q.sat = 0; s.emit({ type: 'thing', id: q.id, what: `beat${d.level}` }); } q.called = true; q.act = d.next; continue; }
    if (!q.called) continue;
    const most = Math.max(0, DRUM.throws.findIndex(h => Math.abs(upSpeed(h) - b.v0) < 0.01)); q.off = 0; q.sat = 0; q.act = 3; q.hits = most; s.emit({ type: 'thing', id: q.id, what: `throw${most}` }); note(run, q.id);
  }
  for (const q of run.live) if (q.id === 'drum' && q.off !== undefined) { q.off += STEP; q.sat! += STEP; }
}
/** Three parked cars, each by itself; the one that he is on is awake, and dips under his feet. */
export function carViews(real: ObstacleView, q: Live, run: Run, x: number): ObstacleView[] {
  const b = run.body, up = b.road?.at === 'up' && !!b.road.cars && b.road.from === q.x, press = run.planks ? sin(Math.PI * clamp(run.planks.t / ROOFS.press)) : 0;
  return Array.from({ length: ROOFS.cars }, (_, i) => { const from = q.x + i * ROOFS.long, on = up && x > from - 0.3 && x < from + ROOFS.long; return { ...real, key: q.key + i * 0.25, x: from, w: 3.9, act: 0, off: undefined, parked: { kind: i as 0 | 1 | 2, awake: on ? clamp((x - from + 0.3) / 0.6) : 0, press: on && !b.flying ? press : 0, at: x - from } }; });
}
const inScene = (q: Live, x: number): boolean => x >= q.x + FILM.scene && x < q.x + q.w;
/** A thing that he has left behind him is kept for as long as he may be sent back to where it can be seen. */
export const onSet = (run: Run, q: Live): boolean => run.live.some(f => f.id === 'film' && !f.away && f.off === undefined && f.x < run.body.x && q.x + q.w > f.x - FILM.keeps && q.x < f.x + f.w);
/** The film: the board shuts, it is quiet on set, and a loud one puts him back on the mark. */
function stepFilm(run: Run, s: Session): void {
  const b = run.body, c = run.cut;
  for (const q of run.live) if (q.id === 'film' && !q.away) {
    q.take ??= 1; if (q.caught !== undefined) q.caught += STEP; if (q.off !== undefined) { q.off += STEP; continue; }
    const on = inScene(q, b.x);
    if (on && !q.act) { q.act = 1; q.caught = undefined; did(run, s, q, 'clap'); }
    if (on && run.blame?.id === q.id) run.blame.t = run.t;
    if (b.x >= q.x + q.w && !c) { q.off = 0; q.act = 0; s.emit({ type: 'thing', id: q.id, what: 'end' }); note(run, q.id); }
  }
  if (!c) return;
  c.t += STEP;
  if (!c.done && c.t >= FILM.cut) { c.done = true; fromTheTop(run, c.q); s.emit({ type: 'thing', id: 'film', what: 'again' }); }
  if (c.t >= FILM.cut + FILM.wipes) run.cut = undefined;
}
/** Back to the mark. What stands on the set stands there as it stood before he came; what is further back is as he left it. */
function fromTheTop(run: Run, q: Live): void {
  const b = run.body, own = new Set(run.street.at(q.x).things.filter(t => t.x > q.x && t.x < q.x + q.w).map(t => t.key));
  forget(b); Object.assign(b, { x: q.x, y: 0, vy: 0, flying: false, airT: 0, airFor: 0, y0: 0, v0: 0, head: 0, duck: 0, slide: undefined, over: undefined, floats: undefined, road: undefined, sinceHic: 99, sinceLand: 0 });
  run.wasX = b.x; run.wasY = 0; run.hicX = run.hicY = undefined; run.chain = 0; run.stumble = 0; ({ left: run.wasLeft, width: run.wasWidth } = camera(run));
  run.live = run.live.filter(o => !own.has(o.key)); for (const key of own) run.seen.delete(key);
  run.nears = []; run.lids = []; q.act = 0; q.take = (q.take ?? 1) + 1;
}
/** 0..1..0: the page is shut like a clapperboard while he is carried back. */
export const cutView = (run: Run): number | undefined => (run.cut ? clamp(1 - Math.abs(run.cut.t - FILM.cut) / FILM.wipes) || undefined : undefined);
/** They walk, and they help. Nothing that they do can spoil a way that was proved without them. */
function stepTrain(run: Run, s: Session): void {
  const t = run.train, b = run.body;
  if (!t) return;
  for (let i = 0; i < t.who; i++) { t.joined[i]! += STEP; t.helped[i]! += STEP; }
  if (t.who > 0) for (const q of run.live) if (q.id === 'pigeons' && !q.harmless && !q.away && q.off === undefined && q.x > b.x && q.x - b.x - BODY.half < FOLLOWERS.sees) { q.off = 0; q.harmless = true; t.helped[0] = 0; s.emit({ type: 'pigeons', hat: false }); }
  if (t.who > 1) for (const q of run.live) if (isPit(q) && !q.away && q.key !== t.warned && q.x > b.x && q.x - b.x < FOLLOWERS.warns * run.street.speed(b.x)) { t.warned = q.key; t.helped[1] = 0; s.emit({ type: 'thing', id: 'followers', what: 'hole' }); }
}
/** For whoever draws them. */
export function trainView(run: Run): GameView['hik']['train'] {
  const t = run.train;
  if (!t?.who) return undefined;
  return TRAIN.slice(0, t.who).map((who, i) => ({ who, behind: FOLLOWERS.behind[i]!, up: FOLLOWERS.up[i]!, join: clamp(t.joined[i]! / FOLLOWERS.joins), help: t.helped[i]! < FOLLOWERS.helps ? sin(Math.PI * t.helped[i]! / FOLLOWERS.helps) : 0 }));
}

/** Once a step, for all of them. */
export function stepH(run: Run, s: Session): void {
  stepTrain(run, s); stepVan(run, s); stepGusts(run, s); stepSkates(run, s); stepBeats(run, s); stepFilm(run, s);
}
/** What there is to see of one of them. */
export function viewH(q: Live, x: number): Partial<ObstacleView> {
  if (q.id === 'icecream') { const { note, beat } = noteAt(q.caught ?? 0); return { tune: { note: q.off === undefined ? note : undefined, beat, hit: q.hits ?? 0, roll: q.act }, act: 0, off: undefined }; }
  if (q.id === 'skates') return q.off !== undefined ? { x: q.x + SKATES.long, act: 0, off: undefined, rolls: clamp(q.off / SKATES.rolls) } : { gone: q.called || undefined, act: 0 };
  if (q.id === 'drum') { const hit = q.sat === undefined ? 0 : clamp(q.sat / DRUM.hit); return { act: 0, off: undefined, sat: undefined, skin: { spot: clamp(q.act - 1, 0, 2) as 0 | 1 | 2, hit: hit < 1 ? hit : 0, level: q.hits ?? 0, done: q.called ? q.act : 0 } }; }
  if (q.id === 'film') return { x: q.x + FILM.crew, w: 4.3, act: 0, off: undefined, set: { take: q.take ?? 1, clap: q.act ? 1 : clamp(1 - (q.x + FILM.scene - x) / FILM.claps), quiet: q.act ? 1 : 0, loud: q.caught === undefined ? 0 : clamp(q.caught / 0.3) } };
  return {};
}
