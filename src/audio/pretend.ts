// A pretend walk for the sound board and the renderer. Not part of the game: nothing imports it but audio.html.
import type { GameEvent, GameView, GagId, HikMode, HouseView, PlaceId, TrickId } from '../contract';

export interface Walk {
  view: GameView;
  /** Moves on by dt seconds and says what happened. */
  tick(dt: number, press: boolean): GameEvent[];
}
const STEP_M = 0.8;
const METRES = [0, 20, 100, 220, 330, 440];

export function createWalk(o: { place: PlaceId; tricks?: TrickId[]; night?: number; speed?: number; gag?: GagId; doorAt?: number; auto?: boolean }): Walk {
  const at = METRES[o.place]! + ((o.night ?? 1) - 1) * 500;
  const hik: GameView['hik'] = { x: 0, y: 0, vy: 0, speed: 0, mode: 'walk', holding: false, hold: 0, holdLimit: 1.35, strain: 0, hitH: 0.85, stride: 0, airT: 0, spin: 0, sinceHic: 9, sinceLand: 0, slope: 0, hatOff: 0, sandwich: false, safe: 0 };
  const view: GameView = { t: 0, dist: at, night: o.night ?? 1, place: o.place, placeBlend: 0, tricks: o.tricks ?? [], camX: 0, streetW: 8, hik, obstacles: [], pickups: [], marks: [], texts: [], boo: 0, hitStop: 0, slopeAt: () => 0, seed: 1, missed: 0 };
  const own = Math.max(2, 2.6 - at * 0.0012);
  let since = 0, flight = 0, power = 0, first = true, foot = 0, slipped = 0, armed = false;
  const mode = (m: HikMode): void => { hik.mode = m; };
  return {
    view,
    tick(dt, press) {
      const ev: GameEvent[] = [], out = (how: 'own' | 'let' | 'slip' | 'after', p: number, air?: number): void => {
        ev.push({ type: 'hic', power: p, how, ...(how === 'let' && hik.hold >= 1.15 ? { big: true } : {}) }); power = p; flight = air ?? (2 * Math.sqrt(48 * (0.8 + 1.8 * p))) / 24;
        mode('air'); hik.airT = 0; hik.sinceHic = 0; hik.holding = false; hik.hold = 0; delete hik.big; hik.strain = 0;
      };
      view.t += dt; hik.sinceHic += dt; hik.sinceLand += dt;
      if (first) { first = false; ev.push({ type: 'land', power: 0 }); }
      hik.speed = o.speed ?? 3.2 + 2.4 * (1 - Math.exp(-view.dist / 350));
      if (view.tricks.includes('lean')) { hik.slope = Math.sin(view.dist / 9); hik.speed *= 1 + 0.12 * hik.slope; }
      view.dist += hik.speed * dt; hik.x += hik.speed * dt;
      const h: HouseView | undefined = view.house;
      if (o.gag && !h && !view.missed) view.house = { x: hik.x + (o.doorAt ?? 1.5) * hik.speed + 1, gag: o.gag, phase: 'approach', p: 0 }, ev.push({ type: 'gate' });
      if (h?.phase === 'approach') { // creeps at 72 cm a second once the key is a metre away
        const cm = h.keyCm ?? (h.x - hik.x) * 100;
        if (cm > 100) { h.keyCm = Math.max(100, (h.x - hik.x) * 100); } else { h.keyCm = cm - 72 * dt; hik.x -= hik.speed * dt * 0.8; }
      }
      if (hik.mode === 'air') {
        hik.airT += dt / flight;
        if (hik.airT >= 1) {
          mode('walk'); since = 0; hik.sinceLand = 0; hik.y = 0; ev.push({ type: 'land', power });
          if (h?.phase === 'turn') { h.phase = 'done'; }
          if (slipped) { slipped--; armed = true; }
        }
        return ev;
      }
      since += dt; hik.stride += (Math.PI * hik.speed * dt) / STEP_M;
      const f = Math.floor(hik.stride / Math.PI);
      if (f !== foot) {
        foot = f; const left = Math.floor((own - since) / (STEP_M / hik.speed)); // steps still to come
        ev.push({ type: 'step', pitch: o.auto !== false && !press && left < 4 ? (4 - Math.max(0, left)) / 4 : 0 });
      }
      if (press && !hik.holding) ev.push({ type: 'holdStart' });
      const gone = (how: 'own' | 'let' | 'slip', p: number): void => {
        if (h?.phase === 'approach') { ev.push({ type: 'gag', id: h.gag, phase: 'turn' }); if (how === 'let') ev.push({ type: 'measure', cm: Math.round(h.keyCm!) }); h.phase = 'turn'; view.missed++; if (h.gag === 'houseHasIt') ev.push({ type: 'hic', power: 1, how: 'house' }); out(how, 1, 1.2); } else out(how, p);
      };
      if (press) {
        const before = hik.hold; hik.holding = true; hik.hold += dt; hik.strain = Math.min(1, Math.max(0, (hik.hold - 0.9) / (hik.holdLimit - 0.9)));
        if (before < 0.9 && hik.hold >= 0.9) ev.push({ type: 'full' });
        if (before < 1.15 && hik.hold >= 1.15) { ev.push({ type: 'big' }); hik.big = true; }
        if (hik.hold > hik.holdLimit) { gone('slip', 0.35); slipped = 2; }
      } else if (hik.holding) gone('let', Math.min(1, Math.max(0, (hik.hold - 0.1) / 0.8)));
      else if (armed && since > 1) { armed = false; out('after', 0); }
      else if (h?.phase === 'approach' ? h.keyCm! <= 100 : o.auto !== false && since > own) gone('own', h ? 1 : 0);
      return ev;
    },
  };
}
