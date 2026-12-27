// Version 1.5, band A (780 to 980 m): the drawings of src/art/further/, given what the rules say (ObstacleView, HikView). Local units are centimetres, the origin is on the pavement at the front edge.
import type { HikView, ObstacleView } from '../contract';
import { clamp, type Pen, smooth } from './pen';
import type { Env } from './things';
import type { Pose } from './hik';
import { circle, poly, seg, spline, type Base } from './further/kit';
import { draw as mattress } from './further/mattress';
import { draw as football } from './further/football';
import { draw as puddle } from './further/puddle';
import { draw as cyclist } from './further/cyclist';
import { draw as yawn } from './further/yawn';
import { draw as hose } from './further/hose';
import { draw as parrot } from './further/parrot';
import { draw as beachball } from './further/beachball';
import { ballY } from '../core/far-c';
import { draw as boom } from './further/boom';
import { draw as trampoline } from './further/trampoline';
import { TRAMPOLINE } from '../core/tuning';
import { draw as balloons } from './further/balloons';
import { draw as underpass } from './further/underpass';
import { draw as bags } from './further/bags';
import { draw as scaffold } from './further/scaffold';
import { draw as alarm } from './further/alarm';
import { draw as cement } from './further/cement';
import { draw as newspaper } from './further/newspaper';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ pen: p, t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx });

/** One of the further things, as it is now. */
export function farThing(p: Pen, o: ObstacleView, e: Env): void {
  const b = base(p, o, e), c = p.ctx;
  switch (o.id) {
    case 'mattress': mattress(c, { ...b, w: o.w, dent: o.guest === undefined ? 0 : Math.min(1, o.guest / 0.12, (1 - o.guest) / 0.2), dentX: o.at, squash: o.squash }); break;
    case 'cement': cement(c, { ...b, w: o.w, prints: o.prints, wade: o.at }); break;
    case 'newspaper': newspaper(c, { ...b, mode: 'fly', y: 1.2 }); break;
    case 'parrot': parrot(c, { ...b, says: o.act > 0 ? e.tr('joggerSays') : undefined, speak: o.act, h: 1.9 }); break;
    case 'hose': hose(c, { ...b, w: o.w, twitch: o.off ?? 0, tight: o.act }); break;
    case 'yawn': yawn(c, { ...b, yawn: o.act, caught: o.off !== undefined && o.off < 1 ? o.off : 0, reach: Math.max(0.5, o.at ?? 2) }); break;
    case 'cyclist': cyclist(c, { ...b, bell: o.act, wave: o.sat === undefined ? 0 : Math.sin(Math.PI * clamp(o.sat / 1.2)), wobble: o.squash, speed: 9, lamp: true }); break;
    case 'puddle': puddle(c, { ...b, w: o.w, splash: o.squash, splashX: o.at, slide: o.at === undefined ? 0 : o.act, slideLen: o.slid }); break;
    case 'football': wall(p, e.lw); football(c, { ...b, ball: o.ball, spin: o.ball?.spin, back: o.ball?.back, wind: o.act, mood: o.mood ?? 'play' }); break;
    case 'beachball': { // the bow it has just flown, in dots behind it. Things in the air are drawn from where they are (index.ts); its shadow stays on the pavement
      const up = o.y ?? 0, at = o.at ?? 0; c.save(); c.translate(0, up * 100);
      beachball(c, { ...b, y: up, land: o.squash, spin: at * -1.4, trail: [1, 2, 3, 4].map(i => ({ x: 0.3 + i * 0.2, y: ballY(at + i * 0.2, !!o.tall) + 0.3 })) }); c.restore(); break;
    }
    case 'boom': boom(c, { ...b, up: o.act, warn: o.off ?? 0 }); break;
    case 'trampoline': trampoline(c, { ...b, shed: true, shedX: TRAMPOLINE.shed - TRAMPOLINE.drawn, squash: o.squash, pressX: o.at }); break;
    case 'balloons': balloons(c, { ...b, bare: !!o.gone }); break;
    case 'underpass': underpass(c, { ...b, len: o.w, echo: o.act, echoX: o.at, from: e.seen?.[0], to: e.seen?.[1] }); break;
    case 'bags': bags(c, { ...b, mode: o.act > 0 ? 'door' : 'offer', thanks: o.off ?? 0 }); break;
    case 'scaffold': scaffold(c, { ...b, len: o.w, bounce: o.squash, landX: o.at }); break;
    case 'alarm': alarm(c, { ...b, alarm: o.act, shame: o.off ?? 0 }); break; // band C
    default: break;
  }
}

/** The garden wall under the child with the ball. The drawing has only the top of it, and without the rest the child stands on a shelf in the air. */
function wall(p: Pen, w: number): void {
  p.shape(poly([-12, -89, 95, -90, 95, -1, -12, -1]), '#fff8e6', w * 0.9);
  if (p.halo > 0) return;
  for (const [y, at] of [[-67, 14], [-45, 40], [-23, 14]] as const) { seg(p, [-12, y, 95, y - 0.5], w * 0.5, '#c98a5a'); for (let x = at; x < 90; x += 52) seg(p, [x, y, x + 0.5, y + 22], w * 0.5, '#c98a5a'); }
}
/** He lies on a mattress, his head the way he was going: on his back if he came down on it (the answer is below 0: he is drawn turned round), on his face if he walked into it. How far over he is, for whoever draws him. */
export function lying(pose: Pose, l: NonNullable<HikView['lies']>, calm: boolean): number {
  const k = calm ? 1 : Math.min(smooth(l.p / 0.2), smooth((1 - l.p) / 0.24));
  pose.footL = [-9, 0, 0]; pose.footR = [9, 0, 0]; pose.legs = 22; pose.lean = 0;
  pose.eyes = l.soft ? (l.p < 0.3 ? 'pop' : 'shut') : 'squeeze'; pose.mouth = l.soft ? (l.p < 0.3 ? 'dots' : 'smile') : 'wavy';
  pose.handL = [-26, l.soft ? 20 : 34]; pose.handR = [24, l.soft ? 16 : 38];
  return clamp(k) * (l.soft ? -1.42 : 1.36);
}

/** He slides out of a puddle: heels first, leaning back, arms where they can find something. */
export function sliding(pose: Pose, left: number, t: number, calm: boolean): void {
  const k = clamp(left / 0.4), s = calm ? 0 : Math.sin(t * 31);
  pose.footL = [4, 0, -0.35 * k]; pose.footR = [19, 0, -0.35 * k]; pose.legs = 23; pose.lean = -0.24 * k + s * 0.02;
  pose.handL = [-30, 30 + s * 5]; pose.handR = [20, 34 - s * 5]; pose.eyes = 'wide'; pose.mouth = 'wavy'; pose.lookX = 0.5;
}

/** A bicycle bell at the left edge of the picture: she has rung, and is not in it yet. k 1..0: how hard. Origin: the middle of the bell. */
export function bellSign(p: Pen, w: number, k: number, t: number, calm: boolean): void {
  const j = calm ? 0 : Math.sin(t * 47) * 3 * k, c = p.ctx;
  c.save(); c.rotate(j * 0.03); c.scale(1.5 + 0.4 * k, 1.5 + 0.4 * k);
  p.shape(spline([[-13, 6, 1], [-12, -6], [-6, -14], [6, -14], [12, -6], [13, 6, 1]], true), '#ffd400', w * 0.9); p.shape(circle(0, 9, 3.4), '#fff', w * 0.6); seg(p, [0, -14, 0, -19], w * 1.2);
  if (p.halo <= 0) for (const d of [-1, 1]) for (const r of [20, 28]) p.line({ closed: false, p: [d * r, -10, d * (r + 4), 0, d * r, 10] }, w * (r === 20 ? 0.9 : 0.6));
  c.restore();
}

/** Band C: he hangs from three balloons, one arm up. */
export function floating(pose: Pose, b: NonNullable<HikView['bunch']>, t: number, calm: boolean): void {
  if (b.off !== undefined) return;
  const k = b.strain, s = calm ? 0 : Math.sin(t * 2.3) * k;
  pose.handL = [-4, 40]; pose.elbowL = -6; pose.lean = s * 0.07 - 0.05 * k;
  if (k > 0.2) { pose.footL = [-10 + s * 5, 3, -0.3]; pose.footR = [11 + s * 7, 7, 0.35]; pose.eyes = 'wide'; pose.mouth = 'smile'; pose.lookY = 0.8; }
}
/** And the balloons, from his hand (the origin). */
export function bunchOf(p: Pen, b: NonNullable<HikView['bunch']>, w: number, t: number, calm: boolean, step: number): void { balloons(p.ctx, { pen: p, t, lw: w, calm, step, held: true, strain: b.strain, away: b.off }); }

/** Band C: a shopping bag in each hand, and no hand left for anything else. */
export function laden(pose: Pose, pull: number): void { pose.handL = [-17, -10 - pull * 4]; pose.handR = [15, -8 - pull * 4]; pose.elbowL = -7; pose.elbowR = 7; pose.noMug = true; pose.cover = 0; }
export function shopping(p: Pen, pull: number, low: number, w: number, t: number, calm: boolean): void { bags(p.ctx, { pen: p, t, lw: w, calm, mode: 'carried', heavy: pull, hands: [{ x: -0.4, y: 0.52 - low }, { x: 0.39, y: 0.5 - low }] }); }

/** Band C: a car alarm that is behind him by now, and still going: its noise comes in from the left edge. */
export function alarmSign(p: Pen, w: number, left: number, t: number, calm: boolean): void {
  if (p.halo > 0) return;
  const k = clamp(left / 0.4), at = calm ? 0 : (t * 2.4) % 1;
  for (let i = 0; i < 3; i++) { const r = 12 + (i + at) * 15; p.line(spline([[r * 0.7, -r], [r * 1.15, 0], [r * 0.7, r]], false), w * (1.7 - i * 0.35) * k, '#e8232a'); }
}

/** He has caught the yawn: eyes shut, everything open, a hand that does not get there in time. */
export function yawning(pose: Pose, left: number, t: number, calm: boolean): void {
  const k = calm ? 1 : Math.min(1, left / 0.25, (1.5 - left) / 0.2 + 0.2);
  pose.eyes = 'squeeze'; pose.mouth = 'roar'; pose.roar = Math.max(pose.roar, 0.75 * k); pose.handL = [-10, 46 * k + 14]; pose.lean = -0.07 * k; pose.lookY = -0.5;
  if (!calm) pose.legs += Math.sin(t * 3) * 0.6;
}

/** The newspaper on his face, or on its way off it. Origin: between his feet. */
export function paperOn(p: Pen, paper: NonNullable<HikView['paper']>, w: number, t: number, calm: boolean): void {
  newspaper(p.ctx, { pen: p, t, lw: w, calm, mode: paper.off === undefined ? 'face' : 'off', off: paper.off, blow: 0 });
}
/** What he sees with a newspaper on his face: yesterday, from very near. Everything ahead of him is behind it. In pixels, from x0 to the right edge. */
export function blindfold(ctx: CanvasRenderingContext2D, x0: number, W: number, H: number, k: number): void {
  if (k <= 0 || x0 >= W) return;
  ctx.save(); ctx.globalAlpha = 0.97 * clamp(k); ctx.fillStyle = '#fbf8ee'; ctx.fillRect(x0, 0, W - x0, H);
  ctx.fillStyle = '#17131f'; ctx.fillRect(x0 + 18, H * 0.16, (W - x0 - 36) * 0.8, H * 0.035); ctx.fillStyle = '#c9ccd6'; ctx.fillRect(x0 + 18, H * 0.23, (W - x0 - 36) * 0.45, H * 0.16);
  ctx.fillStyle = '#8d93a6'; for (let y = H * 0.23; y < H * 0.92; y += H * 0.022) { if (y < H * 0.4) ctx.fillRect(x0 + 18 + (W - x0 - 36) * 0.5, y, (W - x0 - 36) * 0.5, 3); else for (const c of [0, 0.52]) ctx.fillRect(x0 + 18 + (W - x0 - 36) * c, y, (W - x0 - 36) * (0.46 - ((y * 7) % 5) * 0.012), 3); }
  ctx.restore();
}
