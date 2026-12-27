// Section 14: things that hardly ever happen in the street. At most one in a go, whatever evening it is.
import type { GagId, RareId, RareView, TonightId } from '../contract';
import { tonightOf } from '../content/tonight';
import { sin } from './exact';
import { forget } from './body';
import { camera } from './camera';
import { isChalk } from './chalk';
import type { Live } from './live';
import type { Random } from './random';
import { say, type Run, type Session } from './run';
import { FALL, GAP, HOUSE, RARE, STEP, TEXT } from './tuning';

/** What will happen in this go, if anything. */
export function fateOf(r: Random, walks: number, notes: readonly GagId[], tonight: TonightId | undefined): RareId | undefined {
  if (walks < RARE.from || tonightOf(tonight)?.kind === 'once') return undefined;
  let left = r();
  for (const [id, chance] of Object.entries(RARE.chance) as [RareId, number][]) if ((left -= chance) < 0) return id === 'lampWalk' && !notes.includes('lace') ? undefined : id;
  return undefined;
}

function begin(run: Run, s: Session, x: number, phase?: RareView['phase']): void {
  run.rare = { id: run.fate!, x, t: 0, phase }; run.fate = undefined;
  s.emit({ type: 'rare', id: run.rare.id });
}
const enter = (r: RareView, phase: RareView['phase'], x = r.x): void => { r.phase = phase; r.t = 0; r.x = x; };

/** One step of it. True when he is not to move. */
export function stepRare(run: Run, s: Session): boolean {
  const b = run.body, { rare } = run, stretch = run.street.at(b.x), { space, door } = stretch, near = door - b.x;
  if (!rare) {
    if (!run.fate || (run.visit && !run.visit.landed) || b.x < RARE.after) return false;
    switch (run.fate) {
      case 'late': if (space && b.x >= space.from && b.x < space.from + 1) begin(run, s, b.x); break;
      case 'gust': if (near < RARE.gustFrom && near > HOUSE.behindFrom) begin(run, s, b.x); break;
      case 'lampWalk': if (near <= HOUSE.behindFrom) begin(run, s, b.x); break;
      case 'friend': if (b.x > stretch.start + 1 && b.x < stretch.start + 3) { begin(run, s, b.x - RARE.friend.behind); run.rare!.door = door; } break;
      case 'hand': if (space && b.x >= space.from && b.x < space.from + 1) begin(run, s, b.x + run.street.speed(b.x) * RARE.hand.draw + RARE.hand.room, 'draw'); break;
      case 'horse': wakeHorse(run, s); break;
    }
    return false;
  }
  rare.t += STEP;
  const { left } = camera(run);
  switch (rare.id) {
    case 'late': if (rare.t > RARE.late) run.rare = undefined; break;
    case 'gust':
      if (run.visit?.landed) rare.landed = true;
      if (rare.landed && !run.visit) run.rare = undefined;
      break;
    case 'lampWalk': if (near < HOUSE.behindTo || run.visit) run.rare = undefined; break;
    case 'friend': {
      const f = RARE.friend, at = rare.door!, v = run.visit, went = b.x > at || (v?.door === at && v.since !== undefined); // he goes in when Hik goes over
      if (!went) rare.x = Math.min(at - f.stands, rare.x + run.street.speed(b.x) * STEP + (b.x + f.ahead + f.sways * sin(rare.t * f.slowly) - rare.x) * STEP * f.keepsUp);
      if (left > rare.x + HOUSE.width + 1) run.rare = undefined;
      break;
    }
    case 'horse': return stepHorse(run, rare, left);
    case 'hand': return stepHand(run, rare);
  }
  return false;
}

/** The crossed-out thing in front of him was a horse. It gets up. */
function wakeHorse(run: Run, s: Session): void {
  const b = run.body, { door, place } = run.street.at(b.x), v = run.street.speed(b.x);
  if (place !== 4) return;
  const q = run.live.filter((o: Live) => o.id === 'crossout' && !o.word && !o.ghost && !o.away && !o.harmless && o.x > b.x).sort((p, o) => p.x - o.x)[0];
  if (!q || q.x - b.x > RARE.horse.wakes * v || q.x - b.x < RARE.horse.up * v || q.x + RARE.horse.metres > door - GAP.beforeDoor) return;
  q.gone = q.harmless = true;
  begin(run, s, q.x + q.w, 'up');
}
function stepHorse(run: Run, r: RareView, left: number): boolean {
  const b = run.body, h = RARE.horse;
  if (r.phase === 'up' && b.x >= r.x - h.seat && b.flying && !b.bed && (b.vy > 0 || b.y > h.back)) r.x = b.x + h.seat; // it waits under him until he is down
  else if (r.phase === 'up' && b.x >= r.x - h.seat) {
    forget(b); b.flying = false; b.y = 0; b.vy = 0; b.bed = undefined;
    b.cured = h.metres / run.street.speed(b.x);
    enter(r, 'ride'); run.sat = true;
  }
  if (r.phase === 'ride') {
    if (b.cured > 0) r.x = b.x + h.seat;
    else { enter(r, 'down'); say(run, 'note', 'horse', b.x + TEXT.ahead); }
  }
  if (r.phase === 'down' && left > r.x + 1) run.rare = undefined;
  return false;
}
export const riding = (run: Run): boolean => run.rare?.id === 'horse' && run.rare.phase === 'ride';

/** The artist draws a door in the middle of the street, and he walks through it. He comes out at the next one. */
function stepHand(run: Run, r: RareView): boolean {
  const b = run.body, h = RARE.hand;
  if (r.phase === 'draw' || r.phase === 'wait') {
    if (!b.holding && !b.flying) b.clock = 0; // he looks at it
    if (r.phase === 'draw' && r.t >= h.draw) enter(r, 'wait');
    if (b.x < r.x) return false;
    enter(r, 'in');
  }
  if (r.phase === 'in') {
    if (r.t < h.inside) return true;
    const { door } = run.street.at(b.x), to = door + HOUSE.landing, by = to - b.x;
    b.waiting = 0; b.afters = 0; b.flying = false; b.y = 0; b.vy = 0; b.clock = run.street.head; b.sinceLand = 0; b.x = to; run.wasX += by; run.wasLeft += by;
    run.live = []; run.snacks = []; run.sights = []; run.lids = []; run.nears = []; run.chain = 0;
    run.texts = run.texts.filter(t => isChalk(t.style));
    enter(r, 'out', to - h.beside); run.rubs = true;
  }
  if (r.phase === 'out' && r.t > h.fades) run.rare = undefined;
  return false;
}
/** After the fall: that number was not quite honest, and the pencil has to rub it out. */
export function rubOut(run: Run): void {
  if (run.rare?.phase === 'rub') { run.rare.t += STEP; if (run.rare.t > RARE.hand.rubs) run.rare = undefined; return; }
  if (run.rubs && run.fallen!.t > FALL.again) { run.rubs = false; run.rare = { id: 'hand', x: run.body.x, t: 0, phase: 'rub' }; }
}
