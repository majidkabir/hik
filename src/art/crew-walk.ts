// The metres come along (docs/V12.md A): the crew of crew.ts under the street, on the low edge of the pavement. Everything is read off the view, nothing is remembered; the rules do not know that they exist.
import type { GameView, Lang } from '../contract';
import { drawCrew, unitWidth, type Mood, type Shift } from './crew';
import type { Cam } from './ground';
import { drawText, fromRight, layout, script, type TextOpts, turned, unturn } from './lettering';
import { back, clamp, type Ctx, type Pen, smooth } from './pen';

const STAMP = 0.1, SETTLES = 0.22, SOON = 4.5, LATE = 0.62, TRICK = 0.85, JOY = 2.1, JUMP = 0.5, FALLS = 0.5, LEAP = 0.46, HIGH = 16, MILE = 500; // seconds: every tenth metre the last one is stamped flat, the next one has landed; the new one at the left runs in; every 100; the record; a hic; all of them are down. SOON is metres
export const TRICKS = 6, slotOf = (lang: Lang): number => (lang === 'fa' ? 75 : 70);                    // each stands in a place of his own, in hundredths of the height, so that nobody moves when the last one changes
/** The number: the same one that is written after a fall. */
export const metresOf = (v: GameView): number => Math.floor(v.dist);
/** The joke with the stamp is there when there is time for it: every ten metres, and never while something is coming. Every other metre only changes, and has one small thing of its own that is late (crew.ts, `comes`). The eye belongs up there, on the street. */
export const stamps = (v: GameView): boolean => metresOf(v) % 10 === 0 && !v.obstacles.some((q) => q.ghost === undefined && q.x + q.w > v.hik.x && q.x < v.hik.x + SOON);
/** Are they there? From the first whole metre on, or as soon as there is a number to be sorry about. Not at home: nothing is too far there. */
export const crewIsOut = (v: GameView): boolean => !v.home && (v.dist >= 1 || !!v.hik.fall);

export interface CrewPlan { n: number; mood: Mood; hold?: number; since: number[]; trick?: { id: number; k: number }; joy?: number; leap?: number; mind: 'him' | 'us' | 'flag' | '' } // leap: 0..1 through all of them going up, one after the other, arms in the air: he is over his record line, or at another 500 m. Only so high (HIGH, hundredths of their height) that what is written above them stays whole
/** What they are doing. since: for each figure from the left, how many seconds ago it came. */
export function crewPlan(v: GameView, calm: boolean): CrewPlan {
  const h = v.hik, n = metresOf(v), speed = Math.max(0.5, h.speed), digits = String(n).length, since = Array.from({ length: digits }, (_, i) => { const each = 10 ** (digits - 1 - i); return i === digits - 1 && n < 1 ? 9 : (v.dist - Math.floor(v.dist / each) * each) / speed; }), plan: CrewPlan = { n, mood: 'walk', since, mind: '' };
  const past = v.best === undefined ? -1 : (v.dist - v.best) / speed, first = 1 / speed; if (past > 0 && past < first + JOY) plan.joy = past - first; // he is over the line; at the next whole metre it is a new record, and that is the number that will be written
  if (h.fall) return h.mode === 'asleep' ? { ...plan, mood: 'asleep', joy: undefined } : { ...plan, mood: 'heap', hold: calm ? 1 : clamp(h.fall.t / FALLS), joy: undefined };
  if (calm || v.paused !== undefined) return { ...plan, mood: plan.joy !== undefined ? 'proud' : 'stand' };
  const cents = (v.dist % 100) / speed, trick = n >= 200 && cents < TRICK ? { id: (Math.floor(n / 100) + v.seed) % TRICKS, k: cents / TRICK } : undefined, mile = n >= MILE ? (v.dist % MILE) / speed : 9;
  if (past > 0 && past < LEAP) return { ...plan, mood: 'jump', hold: 0, leap: past / LEAP, mind: 'us' }; if (mile < LEAP && !v.thumb) return { ...plan, trick, mood: 'jump', hold: 0, leap: mile / LEAP, mind: 'us' }; // at 500 m they leap first, and what they do every 100 m follows
  const afraid = (h.nearly && (h.nearly.after ?? 0) < 0.5) || (h.over ?? 0) > 0 || (v.nears ?? []).some((q) => q.t < 0.6) || (h.stumble ?? 0) > 0;
  if (h.mode === 'air' && h.sinceHic < JUMP && !v.thumb) return { ...plan, mood: 'jump', hold: h.sinceHic / JUMP };
  if (afraid) return { ...plan, mood: 'scared', mind: 'him' };
  if (plan.joy !== undefined) return { ...plan, mood: 'dance', mind: 'us' };
  if (v.beat) { const left = v.beat.n - v.dist, since = v.beat.since; if (since === undefined ? left > 0 && left < 6 && h.mode !== 'air' : since < JOY) return since === undefined ? { ...plan, mood: 'point', mind: 'flag' } : { ...plan, mood: 'dance', mind: 'us' }; } // somebody else got this far (flag.ts)
  if (trick) plan.trick = trick;
  if (h.mode === 'air') return { ...plan, mood: 'look', mind: 'him' };
  if (h.big) return { ...plan, mood: 'stand', mind: 'him' }; // nobody breathes
  return { ...plan, mind: h.holding && h.hold > 0.2 ? 'him' : '' };
}
/** Something small, every 100 metres, each time something else. */
function turn(id: number, k: number, i: number, all: number, f: string): Shift {
  const up = Math.sin(k * Math.PI), own = clamp(k * 1.6 - (all - 1 - i) * 0.6 / Math.max(1, all - 1)), hop = Math.sin(own * Math.PI);
  switch (id) {
    case 0: return { dy: hop * 18, sy: 1 + hop * 0.08, eyes: 'happy' };                                  // a wave goes through them
    case 1: return { sx: Math.cos(smooth(own) * Math.PI * 2) || 0.05, dy: hop * 9 };                      // a pirouette, one after the other
    case 2: return f === '0' || f === '4' || f === '۷' || f === '۸' ? { dy: up * 16, eyes: 'pop' } : { legs: 1 + 1.15 * Math.min(1, up * 1.6), eyes: 'pop' }; // long legs
    case 3: return { rot: 0.5 * up, eyes: 'proud' };                                                      // a bow
    case 4: return { sy: 1 - 0.42 * hop, sx: 1 + 0.12 * hop, eyes: 'squeeze' };                           // something low, that only they can see
    default: return { eyes: 'pop', still: true };                                                         // they have noticed that somebody is looking
  }
}

export interface CrewSpot { right: number; y: number; h: number; top: number }
/** Where they are, on every screen: their soles on the kerb and clear of the home bar, their hats below what is written up there. right: where the number ends; it grows to the left. */
/** What he writes beside the number after a fall: "too far". */
export const scoreWords = (tr: (k: string, vars?: Record<string, string | number>) => string): string => tr('score', { n: '' }).replace(/^\s*(m|متر)\s+/, '').trim();
// fell, 0 to 1: after a fall they are the score, with `words` beside them. Then they stand on the pavement and not on the kerb, with room under the line for the tails of «زیادی» and "for langt": on a phone without a home bar they stood in the dark strip, and the tails ran into the torn edge.
export function crewSpot(c: { w: number; h: number; ground: number; bottom: number }, lang: Lang, digits: number, fell = 0, words = ''): CrewSpot {
  const D = c.h - c.ground, kerb = c.ground + D * 0.925 - 5 /* the kerb line of ground.ts */, tails = lang === 'fa' ? 0.42 * 40 * c.w / 390 + 2 : /[gjpqy]/.test(words) ? 0.35 * 40 * c.w / 390 + 2 : 5, walks = Math.min(c.ground + D * 0.91, c.h - c.bottom - 9), y = Math.min(walks, walks + (kerb - tails - walks) * fell);
  const right = c.w * (lang === 'fa' ? 0.93 : 0.5), room = right - 7, h = Math.min(80 * c.w / 390, y - c.ground - D * 0.53, (room * 100) / (slotOf(lang) * digits));
  return { right, y, h, top: y - h };
}

export function walkCrew(ctx: Ctx, p: Pen, c: Cam, v: GameView, him: [number, number], tr: (k: string, vars?: Record<string, string | number>) => string): { x: number; y: number; w: number; h: number } | undefined {
  if (!crewIsOut(v)) return undefined;
  let box: { x: number; y: number; w: number; h: number } | undefined, rtl = fromRight(); if (turned.on) him = [c.w - him[0], him[1]];
  unturn(ctx, 0, c.w, () => { rtl = script.lang === 'fa'; box = put(ctx, p, c, v, him, tr, rtl); }); return box;
}
function put(ctx: Ctx, p: Pen, c: Cam, v: GameView, him: [number, number], tr: (k: string, vars?: Record<string, string | number>) => string, rtl: boolean): { x: number; y: number; w: number; h: number } {
  const lang = script.lang, SLOT = slotOf(lang), plan = crewPlan(v, c.calm), digits = plan.since.length, fell = v.hik.fall ? (c.calm ? 1 : smooth((v.hik.fall.t - 0.12) / 0.4)) : 0, words = fell ? scoreWords(tr) : '', at = crewSpot(c, lang, digits, fell, words),
    beside = v.thumb ? 74 * c.w / 390 * smooth(((v.hik.fall?.t ?? 9) - 1.2) / 0.25) : 0, O: TextOpts = { weight: 0.142, seed: 9 }, least = 24 * c.w / 390, unitW = unitWidth(lang) + (fell ? 26 : 0), wants = (SLOT * digits + unitW) * at.h / 100;
  if (fell) { // room for the words: for the smallest they may be, or, when a thumb stands beside them too, for words nearly half as high as the number, so that "too far" is not squeezed against it
    const room = c.w - 40 - beside, one = layout(words, 1, O).width, fair = room / (wants + 0.44 * at.h * one);
    at.h *= 1 - fell * (1 - Math.min(1, beside && 0.44 * at.h * fair >= least ? fair : (room - least * one) / wants));
  }
  const u = at.h / 100, W = SLOT * digits * u, still = c.calm, was = { amp: p.amp, halo: p.halo };
  if (fell) at.right += (rtl ? c.w - 20 - 16 * u - at.right : 20 + W - at.right) * fell; // to the margin where the rest is written
  const newest = plan.since[0]!, comes = !still && !v.hik.fall && newest < LATE && String(plan.n)[0] === '1' ? newest / LATE : 1; // another figure is needed, and it is late
  const x = at.right - W / 2, common = { lang, y: at.y, h: at.h, t: still ? 0 : v.t, seed: v.seed % 997, phase: v.dist * 3.5, slot: SLOT, at: plan.mind === 'him' ? him : plan.mind === 'flag' ? [(v.beat!.n + 0.8 - v.camX) * c.ppm, c.ground - 2.8 * c.ppm] as const : plan.mind === 'us' ? [c.w * 0.5, at.y - at.h * 0.7] as const : undefined };
  p.amp = still ? 0 : 0.6; p.halo = 0;
  const full = stamps(v), breath = v.hik.holding && plan.mood === 'walk' ? 1 - 0.1 * clamp(v.hik.hold) : 1, bump = !still && !v.hik.fall && comes >= 1 && newest >= LATE && newest < LATE + 0.18 && plan.n < 2 * 10 ** (digits - 1) ? Math.sin(((newest - LATE) / 0.18) * Math.PI) : 0;
  const shift = (i: number, f: string): Shift | undefined => {
    const s: Shift = plan.trick ? turn(plan.trick.id, plan.trick.k, i, digits, f) : {}, q = plan.since[i]!; if (breath < 1) { s.sy = (s.sy ?? 1) * breath; s.eyes ??= 'pop'; }
    if (still || v.hik.fall) return s;
    if (plan.leap !== undefined) { const k = clamp(plan.leap * 1.5 - (digits - 1 - i) * 0.5 / Math.max(1, digits - 1)), up = Math.sin(k * Math.PI); return { dy: up * HIGH, sy: 1 + 0.12 * Math.sin(k * Math.PI * 2 + 0.5) * (k < 1 ? 1 : 0), rot: (i % 2 ? 0.1 : -0.1) * up, eyes: 'happy' }; } // the one at the right first
    if (i === 0 && comes < 1) { const k = 1 - (1 - comes) ** 1.5; if (lang !== 'fa') return { dx: -(1 - k) * (at.right - W + 70) / u, run: true, eyes: 'pop' };
      // Persian begins at the right, the unit stands at the left of the number: from the left he ran through «متر» and stood on the wrong side of it. He comes from the right, and jumps over the others
      const far = (c.w + 30 - (at.right - W)) / u, d = (1 - k) * far, over = (digits - 1) * SLOT + SLOT * 0.55, q = clamp(d / over); return { dx: d, dy: d < over ? 4 * 100 * q * (1 - q) : 0, rot: d < over ? -0.5 * Math.sin(q * Math.PI) : 0, run: true, eyes: 'pop' }; }
    if (i > 0 && bump && lang !== 'fa') { s.dx = 9 * bump; s.rot = (s.rot ?? 0) + 0.16 * bump; } // and does not stop in time
    if (q < SETTLES) s.comes = 1 - smooth(q / SETTLES); // something of his own is a moment late: a hat, a foot, an eye
    if (q < SETTLES && full) { if (q < STAMP) { s.dy = (s.dy ?? 0) + 12 * (1 - (q / STAMP) ** 1.6); s.sy = (s.sy ?? 1) * 1.1; } else s.sy = (s.sy ?? 1) * (1 - 0.12 * Math.sin(((q - STAMP) / (SETTLES - STAMP)) * Math.PI)); }
    return s;
  };
  if (full && !still && !v.hik.fall && comes >= 1 && plan.n > 1) { // whoever was the last metre is stamped flat by the next one
    const before = String(plan.n - 1).padStart(digits, ' '); drawCrew(p, { ...common, x, n: plan.n - 1, mood: 'stand', shift: (j) => { const i = j + digits - before.trim().length, q = plan.since[i]!; if (q >= STAMP || before[i] === String(plan.n)[i]) return { hide: true }; const k = q / STAMP; return { dx: (digits - before.trim().length) * SLOT / 2, sy: Math.max(0.08, 1 - k * 1.05), sx: 1 + 0.4 * k, eyes: 'squeeze' }; } });
  }
  const squeeze = lang !== 'fa' ? 0 : comes < 1 ? (1 - back(clamp(comes * 1.6))) * SLOT : -11 * bump; // in Persian the unit stands where the new one has to go, and makes room; and it is the unit that he runs into
  drawCrew(p, { ...common, x, n: plan.n, mood: plan.mood, hold: plan.mood === 'dance' ? undefined : plan.hold, unit: true, unitDx: squeeze, shift });
  let left = at.right - W, right = at.right; const m = unitW * u; if (rtl) left -= m; else right += m;
  const said = v.texts.find((t) => t.key === 'score'); if (v.hik.fall && said) { // they are the number and the m; he writes the rest
    const room = rtl ? left - 16 - beside : c.w - right - 16 - beside, o: TextOpts = { ...O, color: p.mono || p.ink }, full = 40 * c.w / 390, size = Math.min(full, full * room / layout(words, full, o).width), wide = layout(words, size, o).width, rev = c.calm ? 1 : clamp((said.t - 0.25) / 0.25);
    if (rev > 0 && size > 0) drawText(ctx, words, rtl ? left - wide - 4 : right + 4, at.y - 2 * u, size, { ...o, reveal: rev }); if (rtl) left -= wide + 4; else right += wide + 4;
  }
  Object.assign(p, was); return { x: left, y: at.top, w: right - left, h: at.y - at.top };
}
