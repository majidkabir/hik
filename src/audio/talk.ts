// Small talk. Sparse: nobody has much to say, and they say it seldom.
import type { GameView, ObstacleId } from '../contract';
import { clamp, rnd } from './dsp';
import type { Desk } from './desk';
import { MIX } from './mix';
import type { Name } from './sounds';

const TALL: ReadonlySet<ObstacleId> = new Set(['bin', 'barrier', 'crossout', 'ducks', 'jogger', 'cone', 'bikes']);
const LOW: ReadonlySet<ObstacleId> = new Set(['lamp', 'hammock']);
/** What the thing that gets out of his way is made of. */
const MADE_OF: Record<ObstacleId, Name> = {
  kerb: 'sorryWood', bin: 'sorryBin', lamp: 'sorryLamp', washing: 'sorryWood', bikes: 'sorryIron', hammock: 'sorryWood',
  undrawn: 'paper', cone: 'sorryBin', barrier: 'sorryWood', crossout: 'stroke', ducks: 'quack', jogger: 'morning',
};

export function createTalk(desk: Desk) {
  let end = 0, shutUntil = 0, spokeAt = -9, mumbledAt = -9, coneAt = -9, prebenAt = 0, began = 0, fromX = 0, sawX = false, metHouse = NaN, metCone = NaN;
  const sorry = new Set<number>();

  /** One voice at a time, and never while a hiccup is being held. */
  function say(v: GameView, n: Name, db: number, t = 0, pan = 0): boolean {
    if (desk.now + t < end || desk.now < shutUntil || v.hik.holding) return false;
    desk.hit(n, db, { t, pan, rate: 0.97 + 0.06 * rnd() }); end = desk.now + t + 0.8; spokeAt = desk.now; return true;
  }

  return {
    get since() { return desk.now - began; },
    restart() { began = desk.now; end = shutUntil = 0; sorry.clear(); },
    hush() { desk.hushTalk(); end = Math.min(end, desk.now); shutUntil = desk.now + 0.4; },
    tookOff(v?: GameView) { fromX = v?.hik.x ?? 0; },

    landed(v: GameView | undefined, power: number, singing: boolean): void {
      const t = desk.now;
      if (!v || singing || t - spokeAt < 4 || v.house?.phase === 'approach' || v.house?.phase === 'tag') return;
      const over = v.obstacles.some((o) => TALL.has(o.id) && !o.ghost && o.x > fromX && o.x + o.w < v.hik.x + 0.3);
      if (power > 0.35 && over) { if (rnd() < 0.4) say(v, 'proud', MIX.talk, 0.14); }
      else if (t - mumbledAt > 9 && t - began > 4 && rnd() < 0.35 && say(v, 'mumble', MIX.talk - 3, 0.2 + 0.2 * rnd())) mumbledAt = t;
    },

    /** A small grunt as he folds himself under something, and then the mouth is shut. */
    grunts(v: GameView): boolean {
      const x = v.hik.x, low = v.obstacles.some((o) => LOW.has(o.id) && o.x + o.w > x && o.x < x + 2.6);
      if (!low || rnd() > 0.8) return false;
      desk.hit('grunt', MIX.talk + 1); return true;
    },

    frame(v: GameView): void {
      const t = desk.now, x = v.hik.x, h = v.house, mark = v.marks.some((m) => m.kind === 'x' && m.strength > 0 && !m.sleepy);
      if (mark && !sawX && !v.hik.holding && v.hik.mode === 'walk' && t - spokeAt > 7 && rnd() < 0.2) say(v, 'ohq', MIX.talk - 1);
      sawX = mark;
      if (h?.phase === 'waiting' && h.x !== metHouse) { metHouse = h.x; if (rnd() < 0.7) say(v, rnd() < 0.5 ? 'hHmm' : 'hWorry', MIX.homeTalk - 3, 0.1, 0.4); }
      for (const o of v.obstacles) {
        if (o.shoved === undefined) sorry.delete(o.key);
        else if (!sorry.has(o.key)) { sorry.add(o.key); desk.hit(MADE_OF[o.id], MIX.talk + 1, { t: 0.22, pan: 0.2 }); }
        const far = o.x + o.w / 2 - x;
        if (o.id === 'hammock' && !o.word && far > -3 && far < 7 && o.act < 0.1 && t > prebenAt) {
          prebenAt = t + 2.9; desk.hit('presleep', MIX.asleep - Math.abs(far) * 0.8, { pan: clamp(far / 8, -0.5, 0.6) });
        }
        if (o.id === 'cone' && !o.word && o.act === 0 && far > 0 && far < 4.5 && o.key !== metCone && t - coneAt > 5) {
          metCone = o.key; if (rnd() < 0.5 && say(v, 'cones', MIX.talk - 3, 0, 0.35)) coneAt = t;
        }
      }
    },
  };
}
