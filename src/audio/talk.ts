// Small talk. Sparse: nobody has much to say, and they say it seldom. budget.ts remembers when they last did.
import type { GameView, ObstacleId } from '../contract';
import type { Budget } from './budget';
import { clamp, rnd } from './dsp';
import type { Desk } from './desk';
import { MIX } from './mix';
import type { Name } from './sounds';

const TALL: ReadonlySet<ObstacleId> = new Set(['bin', 'barrier', 'crossout', 'ducks', 'jogger', 'cone', 'bikes']);
const LOW: ReadonlySet<ObstacleId> = new Set(['lamp', 'hammock']);
/** What the thing that gets out of his way is made of. */
const MADE_OF: Record<ObstacleId, Name> = {
  snail: 'paper', sweeper: 'sorryIron', moles: 'cloth', drawbridge: 'sorryWood', crystal: 'mmHm', torch: 'mmHm', yesterday: 'paper', wedding: 'cloth', // band G
  walkway: 'sorryIron', carpet: 'paper', plank: 'sorryWood', bubble: 'paper', band: 'sorryIron', fountain: 'sorryIron', castle: 'paper', feather: 'paper', revolving: 'sorryIron', springs: 'sorryIron', // band F
  kerb: 'sorryWood', bin: 'sorryBin', lamp: 'sorryLamp', washing: 'sorryWood', bikes: 'sorryIron', hammock: 'sorryWood',
  undrawn: 'paper', cone: 'sorryBin', barrier: 'sorryWood', crossout: 'stroke', ducks: 'quack', jogger: 'morning', cat: 'prrt', sprinkler: 'paper', skateboard: 'sorryWood', pigeons: 'flutter', dog: 'sorryWood', mattress: 'cloth', football: 'sorryWood', puddle: 'paper', cyclist: 'sorryIron', yawn: 'mmHm', hose: 'paper', parrot: 'flutter', cement: 'paper', newspaper: 'paper', squeak: 'paper', mower: 'sorryIron', letterbox: 'sorryIron', leaves: 'paper', kite: 'paper', cure: 'sorryWood', gate: 'sorryIron', pram: 'sorryWood', trolley: 'sorryIron', crossing: 'sorryIron', seesaw: 'sorryWood', flowers: 'flutter', watchman: 'sorryWood', sofa: 'sorryWood', lead: 'morning', alarm: 'sorryIron', beachball: 'cloth', boom: 'sorryIron', trampoline: 'cloth', balloons: 'cloth', underpass: 'paper', bags: 'mmHm', scaffold: 'sorryWood', stairs: 'sorryWood', blower: 'mmHm', scooters: 'sorryIron', bucket: 'sorryIron', geese: 'quack', photo: 'mmHm', duckling: 'peep', garage: 'sorryIron', drone: 'sorryBin', bus: 'sorryIron', otherhik: 'cshoe', paperboy: 'paper', steam: 'sorryIron', swing: 'sorryIron', gnomes: 'sorryBin', fog: 'paper', statue: 'flutter', lampsabed: 'sorryIron', moon: 'mmHm', hand: 'strokelet', everything: 'sorryBin', preben: 'mmHm', desk: 'sorryIron', eraser: 'paper', joggerwalks: 'morning', house: 'creak', scarecrow: 'sorryWood', musician: 'sorryWood', owl: 'flutter', cold: 'paper', zebra: 'sorryWood', gum: 'paper', queue: 'sorryWood', neon: 'sorryIron', marathon: 'morning', arcade: 'sorryIron', followers: 'prrt', icecream: 'sorryIron', wind: 'flutter', skates: 'sorryIron', drum: 'sorryBin', roofs: 'sorryIron', film: 'sorryWood',
};

export function createTalk(desk: Desk, budget: Budget) {
  let end = 0, shutUntil = 0, spokeAt = -9, prebenAt = 0, breaths = 0, began = 0, fromX = 0, sawX = false, metHouse = NaN, metCone = NaN;
  const sorry = new Set<number>();

  /** One voice at a time, and never while a hiccup is being held. */
  function say(v: GameView, n: Name, db: number, t = 0, pan = 0): boolean {
    if (desk.now + t < end || desk.now < shutUntil || v.hik.holding) return false;
    desk.hit(n, db, { t, pan, rate: 0.95 + 0.1 * rnd() }); budget.mark(n); end = desk.now + t + 0.8; spokeAt = desk.now; return true;
  }

  return {
    get since() { return desk.now - began; },
    restart() { began = desk.now; end = shutUntil = 0; sorry.clear(); },
    hush() { desk.hushTalk(); end = Math.min(end, desk.now); shutUntil = desk.now + 0.4; },
    tookOff(v?: GameView) { fromX = v?.hik.x ?? 0; },
    busy(seconds: number) { end = desk.now + seconds; },

    landed(v: GameView | undefined, power: number): void {
      const t = desk.now;
      if (!v || t - spokeAt < 5 || v.house?.phase === 'approach' || v.house?.phase === 'tag') return;
      const over = v.obstacles.some((o) => TALL.has(o.id) && !o.ghost && o.x > fromX && o.x + o.w < v.hik.x + 0.3);
      if (power > 0.4 && over && budget.ago('proud') > 62 && rnd() < 0.5) say(v, 'proud', MIX.talk, 0.14);
      else if (budget.ago('mumble') > 16 && t - began > 3 && rnd() < 0.5) say(v, 'mumble', MIX.talk - 1, 0.2 + 0.2 * rnd());
      else if (power > 0.55 && budget.fair('breath', 55)) desk.hit('breath', MIX.breath, { t: 0.25, rate: 0.93 + 0.14 * rnd() }); // that was a long way up
    },

    /** A small grunt as he folds himself under something, and then the mouth is shut. */
    grunts(v: GameView): boolean {
      const x = v.hik.x;
      if (!v.obstacles.some((o) => LOW.has(o.id) && o.x + o.w > x && o.x < x + 2.6) || !budget.fair('grunt')) return false;
      desk.hit('grunt', MIX.talk + 1); return true;
    },

    frame(v: GameView): void {
      const t = desk.now, x = v.hik.x, h = v.house, mark = v.marks.some((m) => m.kind === 'x' && m.strength > 0 && !m.sleepy);
      if (mark && !sawX && v.hik.mode === 'walk' && t - spokeAt > 7 && budget.ago('ohq') > 70 && rnd() < 0.3) say(v, 'ohq', MIX.talk);
      sawX = mark;
      if (h?.phase === 'waiting' && h.x !== metHouse) { metHouse = h.x; const n = budget.any(['hHmm', 'hWorry'] as const, 90); if (n) say(v, n, MIX.homeTalk - 4, 0.1, 0.4); }
      for (const o of v.obstacles) {
        if (o.shoved === undefined) sorry.delete(o.key);
        else if (!sorry.has(o.key)) { sorry.add(o.key); if (budget.fair(MADE_OF[o.id])) desk.hit(MADE_OF[o.id], MIX.talk + 2, { t: 0.22, pan: 0.2 }); }
        const far = o.x + o.w / 2 - x;
        if (o.id === 'hammock' && !o.word && far > -3 && far < 7 && o.act < 0.1 && t > prebenAt) { // two breaths a visit is enough to know who it is
          if (t - prebenAt > 9) breaths = budget.fair('presleep', 60) ? 0 : 1;
          if (breaths++ < 2) desk.hit('presleep', MIX.asleep - Math.abs(far) * 0.8, { pan: clamp(far / 8, -0.5, 0.6), rate: 0.94 + 0.12 * rnd() });
          prebenAt = t + 2.9;
        }
        if (o.id === 'cone' && !o.word && o.act === 0 && far > 0 && far < 4.5 && o.key !== metCone) { metCone = o.key; if (budget.ago('cones') > 70 && rnd() < 0.6) say(v, 'cones', MIX.talk - 1, 0, 0.35); }
      }
    },
  };
}
