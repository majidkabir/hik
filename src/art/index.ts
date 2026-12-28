// createArt(): everything on the screen, drawn from a GameView and nothing else. See docs/ART.md for the idea.
import type { Art, GameView, ObstacleView } from '../contract';
import { canvas, clamp, type Ctx, hash, lerp, Pen, Shelf, smooth } from './pen';
import { PAVEMENT } from './sheet';
import { again, apart, type Box, type Cam, chalkHole, clearTexts, comingUp, drawMark, drawPavement, drawTexts, featWords, holeDepth, houseNotes, lidMark, pens, plank, redPencil, shadow, sx, thumb, undrawnNote } from './ground';
import { type Way, wayOf } from '../core/otherway';
import { ALONG, pageEdges, underneath } from './otherway';
import { drawHat, drawHik, HC, stand, hang, poseOf, powerOf, stumble } from './hik';
import { Backdrop } from './backdrop';
import { BIRO, INK, isBiro, type Look, PAL, RED, setNight } from './places';
import { hatAhead, LOOKS, waltz } from './nearly';
import { drawObstacle, drawPickup, jogger, drips, type Env, wordHeight } from './things';
import { hatThief, onBoard } from './further';
import { alarmSign, bellSign, bunchOf, floating, laden, shopping, blindfold, lying, paperOn, sliding, yawning } from './far-a';
import { SIZE_G, waterOf } from './far-g';
import { inCart, onTheSofa, withHim } from './further-b';
import { breathAt, eased, vaultAt } from './further-i';
import { fogOver, inTheBus } from './further-e';
import { clapper, onWheels, skatesOn, train } from './further-h';
import { leavesOver, shoeOn } from './further-c';
import { inDoor, liftF, onSprings, poseF, skin, SPRUNG } from './far-f';
import { drawText, measureText, script, turned } from './lettering';
import { nightly } from './eve-colours';
import { eveBehind, eveFront, flameAt, lightOf } from './eves';
import { flakes, groundOf, lookers, onThing, Other, Tracks } from './eve-ground';
import { drawSights } from './sights';
import { artist, drawHorse, gust, hatsOnHouse, lampAfter, late, sleepwalker, visitorIn } from './rare';
import { answered, exhale, herPose, himAt, lights, night, nightOf, panes, staged, type There, veil, words as lastWords } from './home';
import { changed, remembered, wished, wishSlip } from './wishes';
import { hikStands, houseWalks, nextDoor } from './swap';
import { drawHouse, dimension, follow, houseBehind, houseBody, visitPose } from './house';
import { drawSticker } from './stickers';
import { drawFlag } from './flag';
import { hangSmall } from './small';
import { culpritOf, ringOf, settle } from './ring';
import { Words } from './words';
import { clearCrew } from './crew';
import { crewIsOut, crewSpot, metresOf, scoreWords, walkCrew } from './crew-walk';
import { HAT_SIZE, hatFace, Hats, hit, isBig, punch, rideOf, scraps } from './juice';
import { cheer, contact, dust, EVERY, fallHit, fallKick, FEAT, featKick, Feats, recoil, tally, tallyOf, tape } from './feats';
import { clearChalk, drawChalk } from './chalk';
import { carried } from './slip';
import { passing } from './passing';

const CHALK = '#ffe9c4', SOOT = '#14102a'; // the power cut: white pencil on black paper
type Opts = Parameters<Art['render']>[2];

export function createArt(): Art {
  let dpr = 1, W = 0, H = 0; const back = new Backdrop(), sprites = new Sprites(), said = new Words(), cones = new Hats(), tracks = new Tracks(), other = new Other(), feats = new Feats(); const actors: { x: number; side: number; draw: () => void }[] = []; let way: Way = { side: 1, page: 1, him: 1, turning: false }; let lidKey = 0, lidT = 0, was = '', spoke = script.lang, sits = { dx: 0, pan: 0 };
  function render(ctx: Ctx, given: GameView, o: Opts): void { let v = staged(given); sits = settle(v); if (sits.pan > 0.001) v = { ...v, camX: v.camX - sits.pan }; // after a fall the page slides until he is out of the corner (ring.ts)
    // the evening he turned round, and in night 3, the page is turned round
    way = o.photo ? wayOf({ ...v, hik: { ...v.hik, x: 0 }, house: undefined }) : wayOf(v, o.calm);
    if (!way.turning) { if (way.side > 0) { page(ctx, v, o); return; } turned.on = true; ctx.save(); ctx.translate(o.w, 0); ctx.scale(-1, 1); try { page(ctx, v, o); } finally { ctx.restore(); turned.on = false; } return; }
    // at the door where that begins or ends it is turned over, and he is what it turns about. He and she stand in front of it: nobody is ever as thin as paper
    const X = (v.hik.x - v.camX) * o.w / v.streetW, axis = lerp(X, o.w - X, (1 - way.page) / 2), thin = Math.max(0.004, Math.abs(way.page)) * (way.page < 0 ? -1 : 1); actors.length = 0;
    underneath(ctx, o, v.place, dpr); ctx.save(); ctx.translate(axis, 0); ctx.scale(thin, 1); ctx.translate(-X, 0); ctx.beginPath(); ctx.rect(0, 0, o.w, o.h); ctx.clip(); turned.on = way.page < 0; try { page(ctx, v, o); } finally { ctx.restore(); turned.on = false; }
    pageEdges(ctx, o, [axis - X * thin, axis + (o.w - X) * thin], 1 - Math.abs(way.page));
    for (const { x, side, draw } of actors) { ctx.save(); ctx.translate(axis + (x - X) * thin, 0); ctx.scale(side, 1); ctx.translate(-x, 0); turned.on = side < 0; try { draw(); } finally { ctx.restore(); turned.on = false; } }
  }
  /** Somebody who does not go with the page: while it is turned over he or she is drawn afterwards, in front of it, about x (pixels). side: 1..-1, which way that is. */
  function apartFrom(ctx: Ctx, x: number, side: number, draw: () => void): void {
    if (way.turning) { actors.push({ x, side: Math.abs(side) < 0.02 ? 0.02 : side, draw }); return; } const k = side * way.side; if (k > 0.999) { draw(); return; }
    const was = turned.on; ctx.save(); ctx.translate(x, 0); ctx.scale(Math.abs(k) < 0.02 ? 0.02 : k, 1); ctx.translate(-x, 0); turned.on = side < 0; try { draw(); } finally { ctx.restore(); turned.on = was; }
  }
  function page(ctx: Ctx, v: GameView, o: Opts): void {
    const eve = v.tonight ?? ''; if (eve !== was) { sprites.clear(); was = eve; } const dark = eve === 'dark', light = dark ? lightOf(v) : 1, chalk = dark && light < 0.45; pens.ink = chalk ? '#fff3d6' : INK; pens.red = chalk ? '#ff9a9a' : '#a80a1c';
    if (o.w !== W || o.h !== H || script.lang !== spoke) { spoke = script.lang; resize(o.w, o.h, dpr); }
    const ppm = o.w / v.streetW, still = o.calm || v.boo > 0.5, hush = v.hik.big || v.hik.homing || v.home?.phase === 'lock' || (v.house?.climb === 5 && v.house.phase === 'approach'), step = still || hush ? 0 : Math.floor(v.t * 9), ride = rideOf(v), join = cones.listen(v), feat = feats.listen(v); // when he goes still, every line on the page holds its breath with him
    const cam: Cam = { ref: o.w / 6.2, w: o.w, h: o.h, ppm, ground: Math.round(o.h * PAVEMENT), camX: v.camX, dpr, bottom: o.safeBottom, calm: still, step };
    const next: Look = v.nextPlace ?? ((v.place % 5) + 1) as Look, bx = v.placeBlend > 0.001 ? o.w * (1 - v.placeBlend) : o.w + 40;
    const lookAt = (px: number): Look => (v.boo > 0.5 ? 6 : px < bx || bx > o.w + 20 ? v.place : next);
    const words = (k: string): string => o.tr(k);
    const p = new Pen(ctx), lw = clamp(2.35 * Math.min(v.streetW, 6.8) * 100 / 390, 3, 5.4), px = 100 / ppm; // lw: one ink line, in cm
    setNight(v.night > 1, v.place === 5, eve);
    ctx.save(); const kick = still ? 0 : punch(v, ride) + featKick(feat) + fallKick(v); if (Math.abs(kick) > 0.0005) { const X = (v.hik.x - v.camX) * ppm; ctx.translate(X, cam.ground); ctx.scale(1 + Math.abs(kick), 1 + Math.abs(kick)); ctx.translate(-X, -cam.ground); }

    const gy = (x: number): number => cam.ground - v.slopeAt(x) * ppm;
    // band I, the arcade: what is in there stands on its ceiling. Whatever is drawn about x (metres), as if on the pavement, is drawn up there with its feet up; only what is written stays as it is
    const arcade = v.obstacles.find((q) => q.id === 'arcade'), vaultOf = (x: number): { y: number; turn: number } => (arcade ? vaultAt(arcade.w, x - arcade.x) : { y: 0, turn: 1 });
    const standing = (x: number, py: number): number => { const { y, turn } = vaultOf(x); return y <= 0 ? py : cam.ground - y * ppm + turn * (py - cam.ground); }; // where that is on the page, for what is written
    const vaulted = (x: number, f: () => void): void => { const { y, turn } = vaultOf(x); if (y <= 0) { f(); return; } ctx.save(); ctx.translate(0, cam.ground - y * ppm); ctx.scale(1, Math.abs(turn) < 0.06 ? 0.06 : turn); ctx.translate(0, -cam.ground); try { f(); } finally { ctx.restore(); } };
    const env = (look: Look, ob?: { x: number; w: number }): Env => ({ lw, t: v.t, step, calm: still, look, night: look === v.nextPlace && look !== v.place ? v.nextNight ?? v.night : v.night, hikDx: ob ? clamp((ob.x + ob.w / 2 - v.hik.x) / 2, -1, 1) : 0, tr: words, ink: chalk ? CHALK : isBiro(look) ? BIRO : INK, biro: isBiro(look) || chalk, pal: PAL[look], paused: v.paused });
    const setPen = (look: Look, halo: boolean, own = false): void => { // in the dark, a thin scratched rim; by day a sliver of missed paper on one side
      p.amp = still ? 0 : 0.55 * px; p.paper = isBiro(look) ? '#fff' : PAL[look].knock; p.ink = isBiro(look) && !own ? BIRO : INK; p.mono = isBiro(look) && !own ? BIRO : ''; if (chalk && !own) { p.ink = p.mono = CHALK; p.paper = SOOT; p.halo = 0; return; }
      const night = nightly(look, eve); p.halo = halo ? (night ? 1.1 : 0.4) * px : 0; p.hx = -(night ? 0.3 : 1.1) * px; p.hy = (night ? 0.2 : 0.5) * px; if (night) p.paper = dark ? CHALK : look === 3 ? '#ffd9a8' : PAL[look].knock;
    };
    const twice = (look: Look, own: boolean, seed: number, f: () => void, room = 0): void => { if (v.boo < 0.5 && (room || !isBiro(look) || (dark && own)) && !(chalk && !own)) { setPen(look, true, own); if (room) { p.halo = room * px; p.hx = p.hy = 0; if (look !== 3 && !dark) p.paper = '#fff'; } p.begin(seed); f(); } setPen(look, false, own); p.begin(seed); f(); };

    // 1. the sheet of paper, both ends of it
    const behind = v.house && v.house.phase === 'behind' ? v.house : undefined;
    const scene = (look: Look, x0: number, x1: number): void => { back.draw(ctx, look, v, cam, o.safeTop, x0, x1, words, () => { if (eve === 'other') other.draw(ctx, p, cam, v, o.safeTop + 46, back.farScale(cam), lw); if (eve) eveBehind(ctx, p, cam, v, look, o.safeTop + 46); if (behind && eve === 'swapped') { const k = behind.p, hop = still ? 0.2 : Math.abs(Math.sin(k * Math.PI * 5)); ctx.save(); ctx.translate((-0.45 + 1.51 * k) * o.w, cam.ground - ppm * (1.9 + hop * 0.75)); ctx.scale(ppm * 0.0062, ppm * 0.0062); setPen(look, false); p.begin(5); hikStands(p, behind, v, env(look)); ctx.restore(); } else if (behind) { if (v.rare?.id === 'lampWalk') { p.amp = still ? 0 : 1; lampAfter(ctx, p, cam, v, lw, look, env(look)); } houseBehind(ctx, p, cam, behind, v, look, o.tr, lw); } }, way.turning || way.home !== undefined); if (v.sights?.length && look !== 6) drawSights(ctx, p, cam, v, () => look, o.tr, lw); if (v.remembers && look !== 6) changed(ctx, p, cam, v, look); if (eve) eveFront(ctx, p, cam, v, look); if (look !== 6) tape(ctx, cam, feat, look, o.safeTop + 46, x0, x1); drawPavement(ctx, p, cam, look, x0, x1, v); if (eve) groundOf(ctx, p, cam, v, look); };
    if (v.boo >= 1) back.under(v, cam, o.safeTop, words); // not a line of it would be seen
    else if (bx < o.w + 20) { back.split(ctx, cam, bx, () => scene(v.place, 0, bx + 12), () => scene(next, bx - 12, o.w)); } else scene(v.place, 0, o.w);
    if (v.boo > 0.01) { ctx.globalAlpha = smooth(v.boo); back.draw(ctx, 6, v, cam, o.safeTop, 0, o.w, words); if (v.boo > 0.5) { ctx.globalAlpha = 1; drawPavement(ctx, p, cam, 6, 0, o.w, v); } ctx.globalAlpha = 1; }

    if (eve === 'snow') { flakes(ctx, cam, v.t, v.camX); tracks.listen(v); tracks.draw(ctx, p, cam, gy, lookAt(o.w * 0.3), v.obstacles.filter((q) => q.id === 'undrawn' && !q.word).map((q): [number, number] => [sx(cam, q.x), sx(cam, q.x + q.w)])); }
    if (dark && light < 0.98) { // the power has gone. A hiccup is the only thing that gives any light; and candles
      ctx.fillStyle = SOOT; ctx.globalAlpha = 0.9 * (1 - light); ctx.fillRect(0, 0, o.w, o.h); ctx.globalAlpha = 1; if (light < 0.6) for (const [x, y, w, k] of back.candles) flameAt(ctx, p, x, y, w, k, still ? 0 : v.t);
      if (light < 0.6) for (const q of v.obstacles) if (q.id === 'undrawn' && !q.word) chalkHole(p, cam, sx(cam, q.x), sx(cam, q.x + q.w), gy(q.x), gy(q.x + q.w), CHALK);
    }
    if (v.house?.climb === 5 && !v.home) { const k = v.house.phase === 'approach' ? smooth(v.house.p * 2.4) : v.house.phase === 'turn' ? 1 - v.house.p : 0; veil(ctx, cam, 0.4 * k, 0.86 * k); } // the whole street holds its breath
    const home = v.home; let there: There | undefined; if (home) { if (nightOf(home) === 0) panes(ctx, p, cam, v, back.panes, v.place); lastWords(ctx, cam, v, false, o.tr, lookAt(o.w * 0.4)); }
    said.listen(v, ride); if (v.boo < 0.5 && !home) said.draw(ctx, v, cam, lookAt, (x) => gy(x) - (vaultOf(x).turn < 0 ? 1.1 * ppm : 0));

    // 2. on the pavement: shadows, writing, x and o. A shadow stops at the edge of a hole
    const holes = v.obstacles.filter((q) => q.id === 'undrawn' && !q.word).map((q): [number, number] => [sx(cam, q.x) - 7, sx(cam, q.x + q.w) + 7]);
    const shade = (look: Look, x: number, w: number, y: number, k: number): void => {
      if (chalk) return; // no light, no shadow
      const q = holes.find(([a, b]) => a < x + w && b > x - 26); if (!q) { shadow(ctx, cam, look, x, w, y, k); return; }
      for (const [a, b] of [[-60, q[0]], [q[1], o.w + 60]]) { ctx.save(); ctx.beginPath(); ctx.rect(a, 0, Math.max(0, b - a), o.h); ctx.clip(); shadow(ctx, cam, look, x, w, y, k); ctx.restore(); }
    };
    for (const ob of v.obstacles) { if (ob.id === 'undrawn' && !ob.word && !ob.plank && v.hitStop < 0.3) undrawnNote(ctx, cam, ob, o.tr('noteUndrawn'), lookAt(sx(cam, ob.x + ob.w / 2)), eve === 'bed' || eve === 'glasses'); if (ob.ghost !== undefined || ob.id === 'undrawn' || ob.id === 'underpass' || ob.id === 'scaffold' || ob.id === 'fog' || ob.id === 'gum' || ob.id === 'neon' || ob.id === 'arcade' || vaultOf(ob.x + ob.w / 2).turn < 0 || ob.id === 'moles' || ob.gale?.len || ob.word || ob.gone) continue; const x = sx(cam, ob.x), w = ob.w * ppm; if (x > o.w + 60 || x + w < -60) continue; const air = ob.y ?? 0; shade(lookAt(x), x, w, gy(ob.x), air ? 0.7 : ob.lo > 0.4 && ob.id !== 'lamp' ? 0.9 : 1); }
    const h = v.hik, hg = gy(h.x), hl = lookAt(sx(cam, h.x));
    // what he fell over, and he falls to the left of it, so that both can be seen
    let culprit: ObstacleView | undefined, fallDx = 0; if (h.fall) { culprit = culpritOf(v); fallDx = sits.dx * smooth(h.fall.t / 0.3); } // or to the right of it, where there is no room for him. She runs on, and he does not go with her
    const hx = sx(cam, h.x + fallDx);
    if (h.fall?.kind !== 'out' && !v.nobody && vaultOf(h.x).y <= 0) shade(hl, hx - 0.3 * ppm, 0.6 * ppm, hg, clamp(1 - h.y * 0.28, 0.3, 1)); // the higher he is, the smaller: at the top of a big one a third
    const crew = crewIsOut(v) ? crewSpot(cam, script.lang, String(metresOf(v)).length, h.fall ? 1 : 0, h.fall ? scoreWords(o.tr) : '') : undefined, metres = (): void => { if (!crew) return; const look = lookAt(o.w * 0.35); setPen(look, false); p.halo = 0; const b = walkCrew(ctx, p, cam, v, [hx, hg - (h.y + 0.6) * ppm], o.tr); if (b && h.fall) boxes.push({ key: 'crew', ...b, base: b.y + b.h }); };
    // Something to be proud of has the pavement to itself: from a third of a second before a record or another 500 m until its words have gone, nothing else is written there
    const pace = Math.max(0.5, h.speed), ahead = v.best !== undefined ? (v.best - v.dist) / pace : -1, mileIn = v.dist > EVERY * 0.5 ? (EVERY - (v.dist % EVERY)) / pace : 9, alone = !h.fall && feat !== undefined && feat.t < FEAT.words[feat.kind], soon = !h.fall && !alone && ((ahead > 0 && ahead < FEAT.alone) || mileIn < FEAT.alone);
    if (v.others && !home) passing(ctx, p, cam, v, gy);
    const shifts = home ? undefined : drawChalk(ctx, p, cam, v, gy, lookAt, holes);
    let notes: (() => void) | undefined, boxes: Box[] = []; if (v.wished && !h.fall && !alone) wished(ctx, p, cam, v.wished, o.tr, lookAt(o.w * 0.3)); else if (v.paused === undefined && !home) boxes = drawTexts(ctx, p, cam, v.texts, lookAt(o.w * 0.4), h.fall?.kind === 'out', holes, !!v.thumb && !h.fall, o.tr, culprit ? Math.max(0, gy(culprit.x + culprit.w / 2) - cam.ground) : 0, crew && crew.top - (h.fall ? (/[59]/.test(String(metresOf(v))) ? 0.26 : 0.08) : 0.56) * crew.h, { alone, soon, shifts });
    if (!h.fall && !home && v.paused === undefined && v.boo < 0.5 && !v.thumb) { // and its words. A few metres before, the picture of them is made, so that the moment itself is cheap
      const what = feat?.kind ?? (ahead > 0 && ahead < 2 ? 'record' : mileIn < 1.5 ? 'mile' : undefined), n = feat ? feat.n : (Math.floor(v.dist / EVERY) + 1) * EVERY;
      if (what) featWords(ctx, cam, what, feat ? feat.t : -1, FEAT.words[what], what === 'record' ? o.tr('newBest') : o.tr('score', { n }).split(' ').slice(0, 2).join(' '), crew ? crew.top - 0.42 * crew.h - 2 : cam.ground + (o.h - cam.ground) * 0.6, pace);
    }
    if (v.boo < 0.5 && !h.fall && v.paused === undefined) notes = () => houseNotes(ctx, p, cam, v.texts, lookAt(o.w * 0.5), h.sandwich && h.mode !== 'visit' && !v.obstacles.some((q) => q.lo > 0.05 && q.x + q.w > h.x - 0.6 && q.x < h.x + 4) ? [hx - 0.42 * ppm, hg - (h.y + 0.84) * ppm] : undefined, o.tr);
    if (v.rare?.id !== 'late') metres(); p.mono = ''; if (v.thumb) { if (h.fall) again(ctx, p, cam, v.t + h.fall.t, o.tr('again'), boxes); else thumb(ctx, p, cam, v.thumb, v.t); } const [xDown, oUp] = apart(cam, v.marks); for (const m of v.marks) if ((m.y === undefined || m.kind === 'coneX') && !(h.homing && m.kind !== 'coneX')) vaulted(m.x, () => drawMark(ctx, p, cam, m, gy(m.x), m.edge ? 0 : m.kind === 'x' ? xDown : m.kind === 'o' ? oUp : 0));

    const houseAt = (hs: NonNullable<GameView['house']>, look: Look, layer: 'back' | 'front'): void => { if (v.nextDoor !== undefined) { if (layer === 'back') nextDoor(p, v.nextDoor, env(look)); } else if (home) { if (layer === 'back') { const q = herPose(v, still), at = there; if (at?.inside && at.pose) q.inside = () => { const c = p.ctx, mono = p.mono, ink = p.ink; p.mono = ''; p.ink = INK; c.save(); c.translate(at.x * 100, 0); c.scale(at.scale, at.scale); drawHik(p, at.pose!, lw); c.restore(); p.mono = mono; p.ink = ink; }; houseBody(p, q, env(look)); } } else if (eve !== 'swapped') { drawHouse(p, hs, v, env(look), layer); if (layer === 'back') { hatsOnHouse(p, v, lw, still); if (p.halo <= 0) visitorIn(p, v); } } else if (layer === 'back') hikStands(p, hs, v, env(look)); };
    if (v.beat && !home && v.boo < 0.5) drawFlag(ctx, p, cam, v, o, lookAt);
    if (v.poster && !home) hangSmall(ctx, p, cam, v, o.safeTop, 'pole');
    // 3. what is in the way. When he sleeps she stands behind all of it, and leans over
    const asleep = v.house && v.house.phase === 'waiting' && h.mode === 'asleep';
    if (asleep) { const hs = v.house!, look = lookAt(sx(cam, hs.x + 1.6)); if (h.fall?.kind !== 'out' && !chalk) shadow(ctx, cam, look, sx(cam, hs.x), 3.2 * ppm, cam.ground, 1); ctx.save(); ctx.translate(sx(cam, hs.x), cam.ground); ctx.scale(ppm / 100, ppm / 100); twice(look, false, 7 + step * 3, () => houseAt(hs, look, 'back')); ctx.restore(); }
    if (v.poster && !home) hangSmall(ctx, p, cam, v, o.safeTop, 'paper');
    const atM = (x: number, y: number, f: () => void): void => { ctx.save(); ctx.translate(sx(cam, x), gy(x) - y * ppm); ctx.scale(ppm / 100, ppm / 100); f(); ctx.restore(); };
    const sprite = (to: Ctx | undefined, ob: ObstacleView, look: Look, e: Env, key: string): boolean => { // three drawings of it, shown in turn; six bicycles stand still
      const n = still || ob.id === 'bikes' ? 0 : step % 3, f = (c2: Ctx): void => { const was = p.ctx; p.ctx = c2; twice(look, false, ob.id.length * 97 + n * 13, () => drawObstacle(p, ob, e)); p.ctx = was; };
      return sprites.draw(to, `${chalk ? 'd' : ''}${ob.word && turned.on ? 'T' : ''}${key}|${look === 3 ? 3 : isBiro(look) ? 4 : look === 6 ? 6 : 1}|${still && ob.id !== 'bikes' ? 's' : n}`, ob, (o.w / 580) * dpr, f);
    };
    const dance = h.nearly?.id === 'waltz' && h.nearly.p < 1 && eve !== 'swapped' ? h.nearly : undefined;
    let early = true; // what is still outside the picture is drawn in advance, one thing a frame
    const obstacle = (ob: ObstacleView): void => {
      if (dance && ob.id === 'jogger' && ob.nearly) return; // she is drawn with him
      if (h.cart && !h.fall && ob.key === h.cart.key) return; // band B: so is the trolley that he sits in
      if (h.bus && ob.key === h.bus) return; // band D: and the bus that he walks through
      if (ob.id === 'revolving' && ob.f?.in && !h.fall) return;
      if (h.sofa && !h.fall && ob.key === h.sofa.key) return; // and the sofa that he is carried on
      if (ob.nearly?.id === 'belly' && ob.nearly.p < 1 && ob.id !== 'crossout') ob = { ...ob, squash: 1 - ob.nearly.p };
      if (ob.gone && ob.id !== 'balloons') { if (ride && ride.t < 0.055 && Math.abs(ob.x + ob.w / 2 - h.x) < 0.8) ob = { ...ob, gone: false, squash: 1 }; else return; } const x = sx(cam, ob.x), w = ob.w * ppm;
      if (x > o.w + 90) { if (early && x < o.w * 2.2 && v.boo < 0.5) { const look = bx < o.w + 20 || (v.nextPlace && ob.x > v.camX + v.streetW && v.placeBlend > 0) ? next : v.place, e = env(look, ob), key = stillLife(ob, e); if (key && !sprite(undefined, ob, look, e, key)) early = false; } return; }
      if (x + w < -90) return;
      if (ob.id === 'underpass') { const look = lookAt(clamp(x + w / 2, 0, o.w)); atM(ob.x, 0, () => twice(look, false, 197, () => drawObstacle(p, ob, { ...env(look, ob), t: ob.t, seen: [v.camX - ob.x - 0.3, v.camX + v.streetW - ob.x + 0.3] }))); return; } // band C: what he walks through
      if (ob.id === 'arcade') { const look = lookAt(clamp(x + w / 2, 0, o.w)); atM(ob.x, 0, () => { setPen(look, false); p.begin(211 + step * 13); drawObstacle(p, ob, { ...env(look, ob), t: ob.t, seen: [v.camX - ob.x, v.camX + v.streetW - ob.x] }); }); return; } // band I: one pass, for it is big
      const look = lookAt(x + w / 2), e = env(look, ob), side = ob.aside ?? 0; if (ob.wet) e.lw *= 1.5; e.t = ob.t; if (ob.id === 'hammock' && ob.guest !== undefined) e.guest = () => { const c = p.ctx, was = p.mono, ink = p.ink; p.mono = ''; p.ink = INK; c.save(); c.translate(ob.w * 44, -ob.lo * 100 - 22); c.rotate(1.36); drawHik(p, { ...stand(), legs: 20, body: 66, eyes: ob.guest! < 0.35 ? 'squeeze' : 'pop', mouth: ob.guest! < 0.35 ? 'wavy' : 'dots', lookX: -0.4, lookY: 0.7, handL: [-22, 22], handR: [16, 18], footL: [-9, 4, 0.5], footR: [11, 8, 0.4], hat: [1, 5, 0.1], mug: 0.2 }, lw); c.restore(); p.mono = was; p.ink = ink; };
      const drift = ob.ghost !== undefined ? 0.1 : 0; // the one that is not there does not quite touch the ground
      const gives = h.fall && ob === culprit && ob.id !== 'jogger' && ob.id !== 'lead' && ob.id !== 'geese' && ob.id !== 'scooters' && ob.id !== 'marathon' && !(ob.id in SIZE_G) ? recoil(h.fall.kind, h.fall.t, still) : 0;
      atM(ob.x, (ob.y ?? 0) + drift + side * 0.42 - (h.fall?.kind === 'woken' ? gives / 100 : 0), () => {
        if (gives && h.fall!.kind !== 'woken') { if (h.fall!.kind === 'bonk' && ob.id !== 'lamp') ctx.translate(0, gives * 110); else { const px = ob.id === 'lamp' ? 108 : ob.w * 50; ctx.translate(px, 0); ctx.rotate(gives); ctx.translate(-px, 0); } } // it rocks on its foot, a lamp on its post, and what hangs on a line bobs
        if (side) ctx.scale(1 - side * 0.18, 1 - side * 0.18);
        if (ob.ghost !== undefined) ctx.globalAlpha = clamp(ob.ghost);
        const hung = ob.word && ob.lo > 0 ? ob.lo * 100 : 0, tall = -hung - wordHeight(ob) * 100;
        if (hung) { p.halo = 0; p.mono = ''; for (const k of [0.16, 0.84]) p.line({ closed: false, p: [ob.w * 100 * k, tall, ob.w * 100 * k + 2, -700, ob.w * 100 * k - 3, -1100, ob.w * 100 * k, -1700] }, lw * 0.62, e.ink, 1); } // two strings, up out of the picture
        const key = stillLife(ob, e); if (hung) { ctx.save(); ctx.translate(0, -hung); } // the picture of a word is made once, and hung at the height where it hits
        if (key) sprite(ctx, ob, look, e, key);
        else if (ob.id === 'bikes') { setPen(look, false); p.begin(97 + step * 13); drawObstacle(p, ob, e); } // six at once: no second pass while they fall
        else twice(look, false, ob.key * 97 + step * 13, () => drawObstacle(p, ob, e));
        if (hung) ctx.restore();
        if (eve && !chalk) { setPen(look, false); p.begin(ob.key * 7 + (step % 3)); onThing(p, ob, e, v.tonight, look); if (eve === 'digging' && ob.id === 'undrawn' && !ob.word && ob.ghost === undefined) twice(look, false, ob.key, () => lookers(p, ob, e, h.sinceHic)); }
        if (v.remembers) { setPen(look, false); if (chalk) p.mono = CHALK; p.begin(ob.key * 5); remembered(p, ob, v.remembers, lw); }
        if (ob.plank) twice(look, false, 4, () => plank(p, ob.w * 100, lw));
        if (ob.shoved && ob.shoved < 1) { p.halo = 0; for (const k of [0, 1, 2]) p.line({ closed: false, p: [-16 - k * 13, -14 - k * 22, -28 - k * 13, -14 - k * 22, -40 - k * 14, -13 - k * 22] }, lw); for (const k of [0.25, 0.75]) p.shape({ closed: true, p: [ob.w * 100 * k - 10, 0, ob.w * 100 * k - 8, -7, ob.w * 100 * k + 4, -8, ob.w * 100 * k + 12, -3, ob.w * 100 * k + 12, 0] }, '#fff', lw * 0.8); }
        if (ob.wet) drips(p, ob, e);
        ctx.globalAlpha = 1;
      });
      if (ob.nearly?.id === 'duckling' && (ob.nearly.after ?? ob.nearly.p - 1) > -0.6 && (ob.nearly.after ?? 0) < 0.8) say(ctx, o.tr('duckSays'), Math.min(x + 0.35 * ppm, sx(cam, h.x) - 0.92 * ppm), gy(ob.x) - 0.86 * ppm, 23 * (o.w / 390), o.w);
      if (ob.set && ob.set.clap > 0 && !ob.set.loud && v.boo < 0.5) say(ctx, o.tr('filmQuiet'), x + 0.9 * ppm, gy(ob.x) - 1.75 * ppm, 21 * (o.w / 390), o.w); // band H
      if ((ob.id === 'jogger' || ob.id === 'lead') && ob.ghost === undefined && !(ob.nearly && ob.nearly.p < 1) && Math.abs(ob.x - h.x) < 3.4 && v.boo < 0.5) say(ctx, o.tr('joggerSays'), ob.id === 'lead' ? x + w * 0.88 : x + w / 2, gy(ob.x) - 1.62 * ppm, 21 * (o.w / 390), o.w);
    };
    if (v.rare?.id === 'friend' && !(v.house && (v.house.phase === 'tag' || v.house.phase === 'done'))) atM(v.rare.x, 0, () => { const f = (): void => sleepwalker(p, v, lw, still); twice(lookAt(sx(cam, v.rare!.x)), true, 61 + step, f); });
    if (v.rare?.id === 'hand' && v.rare.phase !== 'rub') artist(ctx, p, cam, v, lookAt(o.w * 0.5));
    const order = [...v.obstacles].sort((a, b) => (a.deck ? -2 : a.id === 'roofs' ? -1 : a.id === 'washing' || a.id === 'hammock' ? 0 : 1) - (b.deck ? -2 : b.id === 'roofs' ? -1 : b.id === 'washing' || b.id === 'hammock' ? 0 : 1));
    const around = (ob: ObstacleView): boolean => ob.id === 'underpass' || ob.id === 'scaffold' || ob.id === 'arcade'; // band C: behind everything that stands in it, or on it
    for (const ob of order) if (around(ob)) obstacle(ob);
    for (const ob of order) if (!around(ob)) vaulted(ob.x + ob.w / 2, () => obstacle(ob));
    if (v.fog && !h.fall) { setPen(lookAt(o.w / 2), false); p.begin(61 + step * 13); fogOver(p, v.fog, { left: v.camX, w: v.streetW, ground: cam.ground, ppm, hik: [h.x, h.y + 0.6] }, v.t, lw, still); } // band D
    const pickups = (flying: boolean): void => { for (const k of v.pickups) { if (k.taken >= 1 || (k.id === 'sandwich') !== flying) continue; const look = lookAt(sx(cam, k.x)), e = env(look); e.t = k.t; const from = flying && v.house ? 1 - smooth(k.t / 0.35) : 0; atM(k.x + (v.house && from ? (v.house.x + 2.22 - k.x) * from : 0), k.y + (2.05 - k.y) * from, () => { if (flying && !still) ctx.rotate(k.t * 7); twice(look, false, k.key * 31 + step * 7, () => drawPickup(p, k, e)); }); } };
    pickups(false);
    const lidded = (x: number, f: () => void): void => vaulted(x, f), onLid = v.marks.find((m) => m.kind === 'o' && m.y !== undefined); if (onLid) { const at = v.obstacles.find((q) => onLid.x > q.x - 0.4 && onLid.x < q.x + q.w + 0.4)?.key ?? 1; if (at !== lidKey) { lidKey = at; lidT = v.t; } lidded(onLid.x, () => lidMark(ctx, p, cam, onLid, gy(onLid.x), v.t - lidT)); } else lidKey = 0;
    for (const m of v.marks) if (m.kind === 'x' && m.y !== undefined) lidded(m.x, () => lidMark(ctx, p, cam, m, gy(m.x), 1));
    if (ride && v.boo < 0.5) vaulted(h.x, () => hit(p, sx(cam, h.x - h.speed * ride.t), gy(h.x) - ride.y * ppm, ride, ppm, lw * ppm / 100, hl, still));
    if (v.lids?.length && v.boo < 0.5) vaulted(h.x, () => scraps(ctx, p, v.lids!, cam, gy, lookAt, lw * ppm / 100));
    if (feat && v.boo < 0.5 && (feat.kind === 'record' || h.y < 0.3)) cheer(ctx, p, cam, feat, hx, hg, lw * ppm / 100, hl); // a record has a line to cross, also from the air; 500 m has none
    if (h.mode === 'walk' && h.sinceLand < 0.34 && !h.nearly && !h.stumble && v.boo < 0.5 && v.paused === undefined) vaulted(h.x, () => dust(p, cam, sx(cam, h.x - h.speed * h.sinceLand), hg - (h.floor ?? 0) * ppm, h.sinceLand, clamp((h.sinceHic - h.sinceLand) / 0.93, 0.35, 1), hl)); // landings have weight

    // 4. the house, and him
    const family = hl === 3 ? nearest(v) : 0, count = tallyOf(v, ride), least = (a: number | undefined, t: number | undefined): number | undefined => (t !== undefined && (a === undefined || t < a) ? t : a), pose = poseOf(h, still, step, { oneEye: v.tricks.includes('oneEye') && h.holding, family, face: clamp(1 + (64 - ppm * 390 / o.w) / 60, 1, 1.2), paused: v.paused, ride, join, near: count?.cm ? count.t : undefined, proud: v.texts.reduce<number | undefined>((a, q) => (q.style === 'last' || q.style === 'sitting' ? least(a, q.passed) : a), v.proud), feat: feat?.t }); if (h.hats && h.fall) { // they fly on over what he fell over, and wait on the other side. Where that is too wide they stay behind him
      const me = h.x + fallDx, at = culprit && culprit.x + culprit.w > me ? culprit.x + culprit.w + 0.5 : me + 0.85; if (at + 0.75 < v.camX + v.streetW) pose.layAt = (at - me) * 100; else { pose.layAt = -39; pose.layStep = -18; } }
    const trip = h.stumble; if (trip !== undefined && trip > 0 && trip < 1) stumble(pose, trip);
    if (h.wind && !h.fall) { pose.lean += 0.14 + (still ? 0 : Math.sin(v.t * 23) * 0.02); pose.hat = [pose.hat[0] - 3, pose.hat[1] + (still ? 1 : 1 + Math.sin(v.t * 31) * 1.5), pose.hat[2] - 0.32]; } // band C: he leans into it, and holds nothing on to his hat
    if (h.tail && !h.fall) { pose.lean -= 0.1; pose.hat = [pose.hat[0] + 3, pose.hat[1] + (still ? 1 : 1 + Math.sin(v.t * 31) * 1.5), pose.hat[2] + 0.28]; } // band H: it is behind him
    if (h.sprinkles) pose.sprinkles = h.sprinkles; // band H
    if (h.duckling !== undefined) pose.duckling = { t: h.duckling, air: h.mode === 'air' ? Math.sin(Math.min(1, h.airT) * Math.PI) : 0, calm: still }; // band C
    pose.squeak = shoeOn(h); pose.specs = eve === 'glasses'; if (eve === 'other' && other.justIn && h.mode === 'walk' && !h.holding) { pose.eyes = 'pop'; pose.lookY = -1; pose.lookX = 0.3; pose.mouth = 'dots'; } // so it can be done
    const self = (): void => { if (eve === 'swapped') houseWalks(p, h, env(hl), ride); else { if (h.springs && !h.fall && h.mode !== 'visit') onSprings(p, h, pose, lw, still); if (h.wheels && !h.fall) skatesOn(p, h, pose, lw, still, v.t); drawHik(p, pose, lw); } };
    let hikY = h.y, front: (() => void) | undefined, hide = !!v.nobody, hikDx = fallDx, cut: number | undefined;
    if (h.lift) hikY += h.lift; if (h.skip !== undefined && !h.fall) hikY += 0.16 * Math.sin(Math.PI * h.skip); // band C: he is on the stairs
    if (h.wheels && !h.fall) { hikY += 0.09; onWheels(pose, h, v.t, still); } // band H: roller skates
    if (h.board && !h.fall) { hikY += 0.12; onBoard(pose, h.board, v.t, still); } // version 1.4: he stands on it
    if (h.laden !== undefined && !h.fall) laden(pose, h.laden);
    if (h.bunch && !h.fall) floating(pose, h.bunch, v.t, still);
    if (!h.fall && h.mode !== 'visit') { hikY += liftF(v) + (h.springs ? SPRUNG : 0); poseF(pose, v, still); } // band F: he stands on a moving walkway; he walks on a red carpet
    const cart = h.cart && !h.fall ? v.obstacles.find((q) => q.key === h.cart!.key) : undefined; if (cart) inCart(pose, h.cart!, v.t, still); // band B: he sits in it
    const bus = h.bus ? v.obstacles.find((q) => q.key === h.bus) : undefined; // band D: he is seen through its windows
    const couch = h.sofa && !h.fall ? v.obstacles.find((q) => q.key === h.sofa!.key) : undefined; if (couch) inCart(pose, h.sofa!, v.t, still); // or on it
    if (h.yawn && !h.fall) yawning(pose, h.yawn, v.t, still);
    if (h.slides && !h.fall && h.mode === 'walk') sliding(pose, h.slides, v.t, still);
    const indoors = h.fall ? undefined : v.obstacles.find((q) => q.id === 'revolving' && q.f?.in); // band F: he is in the revolving door
    const over = h.lies && !h.fall ? lying(pose, h.lies, still) : 0; // version 1.5: he lies on a mattress
    if (v.house && v.house.phase !== 'behind' && !asleep) {
      if (home) there = himAt(v, pose); const q = home ? { y: there!.y, dx: there!.x + v.house.x - h.x, hide: !there!.pose || there!.inside, cut: undefined } : visitPose(pose, v, v.house, still); hikY = q.y; hikDx = q.dx; hide = q.hide; cut = q.cut; if (eve === 'swapped') { hikY = h.y; hikDx = fallDx; hide = false; cut = undefined; }
      const hs = v.house, look = lookAt(sx(cam, hs.x + 1));
      if (!chalk) shadow(ctx, cam, look, sx(cam, hs.x + (hs.gag === 'lace' || hs.gag === 'birdBox' || hs.gag === 'otherSide' ? 0 : follow(hs, v).dx)), 3.2 * ppm, cam.ground, 1);
      const her = (f: () => void): void => { if (way.home === undefined || ALONG.has(hs.gag)) f(); else apartFrom(ctx, sx(cam, hs.x + 1.6), way.home, f); }; // at the door where the page is turned over she goes on standing as she stood
      her(() => atM(hs.x, 0, () => twice(look, false, 7 + step * 3, () => houseAt(hs, look, 'back'))));
      front = () => her(() => atM(hs.x, 0, () => { setPen(look, false); p.begin(9 + step * 3); houseAt(hs, look, 'front'); }));
    }
    if (v.hat || h.bare) pose.noHat = true; // a pigeon has it, or it is in the post
    const rare = v.rare; if (rare?.id === 'gust' && !rare.landed && rare.t > 0.15) pose.noHat = true; if (rare?.id === 'horse' && rare.phase === 'ride') hide = true; if (rare?.id === 'hand' && rare.phase === 'in') hide = true; if (h.inBed !== undefined || (h.washed && h.washed > 0.12 && h.washed < 0.9)) hide = true;
    if (eve === 'swapped' && h.nearly?.id === 'waltz' && h.nearly.p < 1) { const n = h.nearly, k = Math.sin(n.p * Math.PI) ** 0.4; hikY += (1.3 - hikY) * k; hikDx = (n.x + n.w / 2 - h.x) * k; } // she has never carried a house before, and it does not show
    if (v.paused !== undefined && !h.fall) { // the pause strip is torn across the sky (.carry-on in ui.css). If he is up there he hangs from its edge, so that he can always be seen
      hide = false; cut = undefined; const edge = cam.ground - 0.64 * o.w - (sx(cam, h.x + hikDx) - o.w / 2) * 0.056 - 12, most = (cam.ground - edge) / ppm - 1.2; if (hikY > most) { hikY = most; hang(pose); }
    }
    if (arcade && !home) hikY = lerp(hikY, eased(hikY), clamp(vaultOf(h.x).y / 1.5)); // band I
    const drawHim = (): void => vaulted(h.x, onHisFeet), onHisFeet = (): void => { if (way.turning && !(v.house && ALONG.has(v.house.gag))) apartFrom(ctx, hx, way.him, himself); else himself(); };
    const himself = (): void => {
      if (hl === 5 && h.mode !== 'fall' && v.boo < 0.5) smell(ctx, p, cam, hx + 0.2 * ppm, hg - (hikY + 0.62) * ppm, v.t);
      if (h.fall?.kind === 'out') { fallOut(h.fall.t); return; }
      if (h.safe > 0 && !still && Math.floor(v.t * 9) % 2) ctx.globalAlpha = 0.55;
      ctx.save(); if (cut !== undefined) { ctx.beginPath(); ctx.rect(0, 0, sx(cam, cut), o.h); ctx.clip(); }
      const inHerPen = (f: () => void): void => { const { ink, mono, paper } = p; if (p.halo <= 0 && (chalk || isBiro(hl))) { p.ink = p.mono = chalk ? CHALK : BIRO; if (chalk) p.paper = SOOT; } f(); p.ink = ink; p.mono = mono; p.paper = paper; }; // only he has any colour there, also when she has got hold of him
      const ahead = eve === 'swapped' ? undefined : hatAhead(h), partner = dance && v.obstacles.find((q) => q.id === 'jogger' && q.nearly);
      if (dance && partner) atM(dance.x + dance.w / 2 + (h.x - dance.x - dance.w / 2) * smooth(dance.p), 0, () => twice(hl, true, 501 + step * 29, () => waltz(p, dance, pose, lw, still, (turned, arms) => { const c = p.ctx; c.save(); if (turned) c.scale(-1, 1); c.translate(-25, 0); inHerPen(() => jogger(p, partner, { ...env(hl), t: partner.t }, arms)); c.restore(); }, inHerPen)));
      else if (bus) atM(bus.x, 0, () => twice(hl, true, 501 + step * 29, () => inTheBus(p, bus, { ...env(hl), t: bus.t }, h.x - bus.x, hikY, self)));
      else if (couch) atM(couch.x, 0, () => twice(hl, true, 501 + step * 29, () => onTheSofa(p, couch, env(hl), h.sofa!.t, h.x - couch.x, self)));
      else if (indoors) atM(indoors.x, 0, () => twice(hl, true, 501 + step * 29, () => inDoor(p, indoors, env(hl, indoors), h.x - indoors.x, () => { ctx.translate(0, -hikY * 100); self(); })));
      else if (cart) atM(cart.x, 0, () => twice(hl, true, 501 + step * 29, () => withHim(p, cart, env(hl), self))); // the far side of the basket, he, the near side
      else atM(h.x + hikDx, hikY, () => twice(hl, true, 501 + step * 29, () => { if (h.board?.back && !h.fall) ctx.scale(-1, 1); if (over) { ctx.translate(0, -13 * Math.abs(over)); if (over < 0) ctx.scale(-1, 1); ctx.rotate(over); } self(); }, h.big ? 3.2 : 0)); // backwards: he looks where he has been
      if (v.hat && !h.fall) { const fl = v.hat; atM(fl.x, fl.y, () => twice(hl, true, 83 + step * 7, () => hatThief(p, fl, lw, still, () => hatOn(p, lw, 0)))); }
      if (ahead) atM(h.x + ahead.x, hikY + ahead.y, () => twice(hl, true, 77, () => { ctx.save(); ctx.rotate(ahead.turn); hatOn(p, lw, h.hats); ctx.restore(); })); ctx.globalAlpha = 1; ctx.restore();
      if (h.sinceHic < 0.4 && h.mode === 'air' && !still && !(ride && Math.abs(ride.t - h.sinceHic) < 0.06)) burst(p, sx(cam, h.x - h.speed * h.sinceHic), hg - (h.floor ?? 0) * ppm, h.sinceHic, isBig(h) ? 1.45 : powerOf(h), ppm, lw * (isBig(h) ? 0.7 : 1) * ppm / 100, h.spin !== 0 ? RED : hl === 3 ? '#fff8ea' : INK);
      if (h.strain > 0.05 && h.holding && !h.big) steam(p, cam, hx, hg - 1.0 * ppm, h.strain, step);
    };
    const fallOut = (t: number): void => { // off the bottom of the paper; a hand comes up and puts the hat on the pavement
      const pit = v.obstacles.find((q) => (q.id === 'undrawn' || q.id === 'plank') && h.x > q.x - 0.6 && h.x < q.x + q.w + 0.6) ?? waterOf(v), cx = pit ? clamp(h.x, pit.x + 0.32, pit.x + pit.w - 0.32) : h.x, drop = -h.y;
      if (drop < 3.4) { ctx.save(); if (drop > 0.15) { ctx.beginPath(); ctx.rect(pit ? sx(cam, pit.x) : 0, 0, pit ? pit.w * ppm : o.w, cam.ground + holeDepth(cam)); ctx.clip(); } atM(cx, -drop, () => twice(hl, true, 501, () => self())); ctx.restore(); }
      t -= LOOKS; const k = smooth((t - 1.0) / 0.35), side = pit ? pit.x - 0.34 : cx - 0.7;
      if (k > 0) { const put = smooth((t - 1.4) / 0.35), gx = pit ? pit.x + 0.22 : cx; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, o.w, cam.ground + holeDepth(cam) * 0.94); ctx.clip(); ctx.translate(sx(cam, gx), cam.ground); ctx.scale(ppm / 100, ppm / 100); const gone = h.mode === 'asleep'; twice(hl, true, 77, () => { const ax = (side - gx) * 100 * put, ay = -34 * k + 34 * put * 0.45; if (gone) { p.ctx.save(); p.ctx.translate(ax, ay); hatOn(p, lw, h.hats); p.ctx.restore(); return; } p.tube({ closed: false, p: [6, 170, 10, 100, 8 + ax * 0.2, 40 + (1 - k) * 90, ax * 0.6, ay * 0.6 + (1 - k) * 120, ax, ay + (1 - k) * 150] }, 7, HC.pink, lw * 0.8); p.ctx.save(); p.ctx.translate(ax, ay + (1 - k) * 150); hatOn(p, lw, h.hats); p.ctx.restore(); }); if (gone) for (const i of [0, 1, 2]) { const f = still ? 0.3 + i * 0.3 : (v.t * 0.35 + i * 0.33) % 1; ctx.globalAlpha = Math.min(1, 3 * (1 - f)); drawText(ctx, 'z', 22 + i * 7 + f * 16, 30 - f * 95, 20 + f * 26, { weight: 0.17, color: hl === 3 && f > 0.3 ? '#fff8ea' : f < 0.3 ? '#fff' : INK, seed: i }); } ctx.globalAlpha = 1; ctx.restore(); }
    };
    if (h.train && (!v.house || v.house.phase === 'behind' || h.mode !== 'visit')) atM(h.x, 0, () => twice(lookAt(sx(cam, h.x - 1)), true, 331 + step * 7, () => train(p, h, v.t, lw, still))); // band H: behind him, on the pavement
    if (v.house && front && v.house.phase !== 'approach' && v.house.phase !== 'waiting') { if (h.mode === 'visit') { if (!hide) drawHim(); front(); notes?.(); } else { front(); notes?.(); drawHim(); } } else { front?.(); notes?.(); if (!hide) drawHim(); } // paper goes in front of the house and its tree, and behind him

    if (count && !hide && v.paused === undefined) tally(ctx, p, cam, count, sx(cam, h.x + hikDx) + pose.dx * ppm / 100, standing(h.x, gy(h.x) - (hikY + (pose.dy + pose.legs + pose.body + 35 + Math.max(0, pose.hat[1])) / 100 + [0, 0.17, 0.33, 0.46][Math.min(h.hats ?? 0, 3)]!) * ppm)); // the red pencil's number rides along, on top of his hat or of the last one on it

    if (home && v.house) { const n = nightOf(home); const an = answered(home); if (an !== undefined) houseNotes(ctx, p, cam, [{ key: 'miss.', x: 0, t: an, style: 'note', still: clamp(an * 0.12, 0, 0.9) }], lookAt(o.w * 0.5), undefined, () => o.tr('thereYouAre')); exhale(p, home, hx, hg - 0.62 * ppm, ppm / 100); if (home.phase === 'lock' && home.t < 2.6) { ctx.globalAlpha = 1 - smooth((home.t - 1.9) / 0.7); dimension(ctx, p, cam, 0, sx(cam, v.house.x), sx(cam, v.house.x), cam.ground - 1.3 * ppm); ctx.globalAlpha = 1; } if (n > 0) { const hx0 = sx(cam, v.house.x - 0.3), hx1 = sx(cam, v.house.x + 3.6), top = cam.ground - 4.3 * ppm; night(ctx, cam, n, sx(cam, v.house.x + 1.6), still, v.t, (x, y) => !(x > hx0 && x < hx1 && y > top));  if (home.phase !== 'out') panes(ctx, p, cam, v, back.panes, v.place); lastWords(ctx, cam, v, true, o.tr, v.place); } const door = v.house.x; atM(door, 0, () => lights(ctx, p, v, lw, still)); ctx.restore(); return; }
    cones.draw(ctx, p, cam, gy, lw, v.t);
    if (v.nextDoor !== undefined && v.nextDoor > 1.5 && v.house && o.tr('nextDoor') !== 'nextDoor') say(ctx, o.tr('nextDoor'), sx(cam, v.house.x + 0.5), cam.ground - 1.55 * ppm, 23 * (o.w / 390), o.w);
    if (h.laden !== undefined && !h.fall) atM(h.x + hikDx, hikY, () => twice(lookAt(sx(cam, h.x)), true, 211, () => shopping(p, h.laden!, Math.max(0, 0.85 - h.hitH) * 0.5, lw, h.stride / 3, still)));
    if (h.bunch && (!h.fall || h.bunch.off !== undefined)) { const bu = h.bunch, at = bu.off === undefined; atM((at ? h.x + hikDx : bu.x) - 0.26, (at ? hikY : bu.y) + 1.02, () => twice(lookAt(sx(cam, h.x)), true, 89 + step * 3, () => bunchOf(p, bu, lw, v.t, still, step))); }
    if (h.paper && !h.fall) { const pa = h.paper; atM(h.x + hikDx, hikY, () => twice(lookAt(sx(cam, h.x)), true, 87 + step * 3, () => paperOn(p, pa, lw, v.t, still))); } // version 1.5: yesterday's paper, on his face
    if (h.breath && !h.fall) atM(h.x + hikDx + 0.24, hikY + 0.5, () => twice(lookAt(sx(cam, h.x)), true, 313 + step * 3, () => breathAt(p, h.breath!, v.t, lw, still))); // band I: in the cold it counts for him
    if (v.blind && !h.fall) blindfold(ctx, sx(cam, h.x + 0.75), o.w, o.h, v.blind);
    for (const q of v.obstacles) if ((q.id === 'bubble' || q.id === 'feather') && q.f?.y !== undefined) atM(q.x, 0, () => twice(lookAt(sx(cam, q.x)), false, 93 + step * 13, () => skin(p, q, env(hl, q)))); // band F: the bubble is all round him, and the feather is in front of his nose
    pickups(true); // thrown after him, in front of everything
    if (v.house?.phase === 'approach' && v.house.keyCm !== undefined && v.house.keyCm <= 170) dimension(ctx, p, cam, v.house!.keyCm!, sx(cam, v.house!.x) - (v.house!.keyCm! / 100) * ppm, sx(cam, v.house!.x), cam.ground - 1.3 * ppm);
    if (!h.fall && v.boo < 0.5) { // a sign stays until the thing itself is in the picture
      const seen = v.coming?.[0], edge = v.camX + v.streetW, inside = seen ? undefined : v.obstacles.find((q) => (q.id === 'crossout' || q.id === 'barrier' || q.id === 'jogger' || q.id === 'ducks' || q.id === 'sprinkler' || q.id === 'dog' || q.id === 'parrot' || q.id === 'gate' || q.id === 'pram' || q.id === 'crossing' || q.id === 'sofa' || q.id === 'lead' || q.id === 'geese' || q.id === 'scooters' || q.id === 'bus' || q.id === 'otherhik' || q.id === 'gnomes' || q.id === 'zebra' || q.id === 'queue' || q.id === 'marathon' || q.id === 'band' || q.id === 'fountain' || q.id === 'crystal' || q.id === 'torch') && !q.word && q.ghost === undefined && q.x <= edge && q.x > edge - 0.8);
      const bike = v.obstacles.find((q) => q.id === 'cyclist' && q.act > 0 && q.x + q.w < v.camX + 0.2); // version 1.5: she has rung, behind him. Her bell hangs at the left edge until she is in the picture
      if (bike) atM(v.camX + 0.5, 1.45, () => twice(lookAt(sx(cam, v.camX + 0.5)), false, 91 + step * 5, () => bellSign(p, lw, bike.act, v.t, still)));
      if (h.loud && !v.obstacles.some((q) => q.id === 'alarm' && q.x + q.w > v.camX + 0.5)) atM(v.camX, 1.0, () => twice(lookAt(sx(cam, v.camX + 0.3)), false, 95 + step * 5, () => alarmSign(p, lw, h.loud!, v.t, still)));
      const sign = (id: ObstacleView['id']): ObstacleView['id'] => (id === 'parrot' ? 'jogger' : id); // version 1.5: the parrot has her sign
      if (seen) comingUp(ctx, p, cam, sign(seen.id), clamp((seen.of - seen.in + 0.02) / 0.12), o.tr); else if (inside) comingUp(ctx, p, cam, sign(inside.id), still ? 1 : clamp((0.8 - (edge - inside.x)) / 0.25), o.tr);
    }
    if (rare?.id === 'horse') { const lk = lookAt(sx(cam, rare.x)); atM(rare.x, 0, () => twice(lk, false, 71 + step, () => drawHorse(p, v, pose, lw, still, lk, env(lk)), 0.5)); }
    if (rare?.id === 'gust') gust(ctx, p, cam, rare.t, lw, hx, hl); if (rare?.id === 'late') { if (!h.fall) late(ctx, p, cam, rare.t, hx, env(hl), !!h.shoes); metres(); } if (rare?.id === 'hand' && rare.phase === 'rub') artist(ctx, p, cam, v, hl);
    // 5. the red pencil
    if (v.hitStop >= 0 && h.fall && (h.mode === 'fall' || h.mode === 'sit' || h.mode === 'asleep')) {
      const best = culprit;
      if (best) { const q = ringOf(best, cam, hx); p.mono = ''; vaulted(best.x + best.w / 2, () => redPencil(p, cam, v.hitStop, q.x, gy(best.x) - cam.ground + q.y, q.rx, q.ry));
        if (v.boo < 0.5) vaulted(h.x, () => { const at = contact(cam, v, best, sx(cam, h.x), hg); fallHit(ctx, p, cam, h.fall!.kind, h.fall!.t, at[0], at[1], [hx, hg - (hikY + 0.92) * ppm], lw * ppm / 100, hl); }); // every fall has a hit, each kind its own (feats.ts)
      }
    }
    if (v.wishes && h.fall) wishSlip(ctx, p, cam, v.wishes, h.fall.t, o.tr, lookAt(o.w * 0.7));
    if (v.slip) carried(ctx, p, cam, v, o.safeTop, o.tr, lookAt); // the excuse that nobody had time to read (slip.ts)
    if (v.cut && !h.fall) clapper(ctx, o.w, o.h, v.cut); // band H: take 2
    if (v.leaves !== undefined && !h.fall) leavesOver(ctx, o.w, o.h, v.leaves, v.t, still); // band B: he is in the wheelbarrow, and for a second so are we
    ctx.restore();
  }
  const nearest = (v: GameView): number => { for (const q of v.obstacles) if (q.id === 'cone' && Math.abs(q.x - v.hik.x) < 3) return q.x > v.hik.x ? 1 : -1; return Math.sin(v.camX * 0.8) > 0 ? 0.9 : -0.9; };
  function resize(w: number, h: number, d: number): void { W = w; H = h; dpr = d; back.reset(d, w, h); clearTexts(); clearChalk(); clearCrew(); sprites.clear(); said.clear(); }
  return { render, resize, sticker: (ctx, id, size) => drawSticker(ctx, id, size) };
}

// things that are standing still are drawn three times and then shown in turn
function stillLife(o: ObstacleView, e: Env): string {
  if (o.squash || o.startled || o.flat !== undefined) return ''; if (o.wet || (e.paused !== undefined && o.id === 'bin' && !o.word)) return ''; const a = o.act, f = [o.word ? 'w' : '', o.asleep ? 's' : '', e.night > 1 ? 'n' : ''].join('');
  if (o.word) return `${o.id}${f}${o.w}`;
  switch (o.id) {
    case 'kerb': case 'crossout': return o.id + f; case 'bin': return a === 0 ? 'bin' + f : ''; case 'barrier': return 'barrier' + (Math.floor(o.t) % 2);
    case 'lamp': return a === 0 || a === 1 ? 'lamp' + a + f + (o.deck ?? '') : ''; case 'cone': return o.y ? '' : a === 0 ? 'cone' + f : a === 1 ? `cone${f}c${Math.round(e.hikDx * 2)}` : '';
    case 'roofs': return o.parked && !o.parked.awake ? `roofs${o.parked.kind}` : ''; // asleep each is one picture
    case 'bikes': return !o.fallen || o.fallen.every((q) => q === 0) ? 'bikes0' : ''; default: return '';
  }
}
class Sprites {
  private all = new Shelf<{ c: HTMLCanvasElement; k: number; x: number; y: number }>(9e6);
  clear(): void { this.all.clear(); }
  draw(ctx: Ctx | undefined, key: string, o: ObstacleView, big: number, f: (c: Ctx) => void): boolean { // ctx is in cm with the origin at the front edge
    let s = this.all.get(key); const had = !!s;
    if (!s) { // always made for the closest view; the browser makes them smaller
      const l = o.id === 'bikes' ? 60 : 45, r = o.id === 'lamp' || o.id === 'bikes' ? 90 : 45, t = o.id === 'lamp' ? 370 : o.id === 'crossout' || o.id === 'barrier' ? 195 : 150, c = canvas((o.w * 100 + l + r) * big, (t + 22) * big), g = c.getContext('2d')!;
      g.scale(big, big); g.translate(l, t); f(g); s = this.all.put(key, { c, k: big, x: -l, y: -t });
    }
    ctx?.drawImage(s.c, s.x, s.y, s.c.width / s.k, s.c.height / s.k); return had;
  }
}
function hatOn(p: Pen, lw: number, more = 0): void { drawHat(p, 0, -8, 0.05, lw); let y = -8; for (let i = 0; i < Math.min(more, 3); i++) { const s = HAT_SIZE[i]; y -= 17.5 * (i ? HAT_SIZE[i - 1] : 1); p.ctx.save(); p.ctx.translate(1 + i, y); p.ctx.rotate(0.08 * (i % 2 ? -1 : 1)); p.ctx.scale(s, s); drawHat(p, 0, 0, 0, lw / s); if (i === Math.min(more, 3) - 1) hatFace(p, 'sad', lw / s); p.ctx.restore(); } }
function say(ctx: Ctx, text: string, x: number, y: number, size: number, w: number): void { const m = measureText(text, size, { weight: 0.16 }); drawText(ctx, text, clamp(x - m.width / 2, 8, w - m.width - 8), y, size, { weight: 0.16, color: INK, halo: '#fff' }); }
function burst(p: Pen, x: number, y: number, t: number, pw: number, ppm: number, lw: number, col: string): void { // the pavement jumps too, as hard as he does
  const k = 1 - (1 - t / 0.4) ** 3, n = 5 + Math.round(pw * 6), r = ppm * (0.24 + k * (0.3 + 0.75 * pw)), l = ppm * (0.1 + 0.42 * pw) * (1 - k); p.halo = 0; p.mono = '';
  for (let i = 0; i < n; i++) { const a = Math.PI + ((i + 0.5) / n) * Math.PI, c = Math.cos(a), s = Math.sin(a) * (0.34 + 0.2 * (i % 2)), q = l * (0.6 + 0.7 * hash(i, 3)); if (q < 1.5) continue; p.line({ closed: false, p: [x + c * r, y + s * r - 2, x + c * (r + q * 0.5), y + s * (r + q * 0.5) - 2, x + c * (r + q), y + s * (r + q) - 2] }, lw * (1.1 + pw * 0.9), col, 0.4); }
}
function steam(p: Pen, c: Cam, x: number, y: number, s: number, step: number): void { p.halo = 0; p.mono = ''; for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { const X = x + k * (c.ppm * 0.42 + i * 7), Y = y - 8 + i * 11 + hash(step, i, k) * 4; p.line({ closed: false, p: [X, Y, X + k * 5, Y - 4, X + k * 8, Y + 1, X + k * (12 + 5 * s), Y - 4] }, 2.6, INK); } }
function smell(ctx: Ctx, p: Pen, c: Cam, x: number, y: number, t: number): void { // fresh bread, one line, straight up his nose
  const q: number[] = [], n = 26; for (let i = 0; i <= n; i++) { const f = i / n, X = x + 6 + f * (c.w - x + 20); q.push(X, y - f * 46 + Math.sin(f * 15 + (c.calm ? 0 : t * 3)) * (3 + f * 13)); } p.halo = 0; p.mono = ''; ctx.globalAlpha = 0.55; p.line({ closed: false, p: q }, 3, '#b9773c', 0.4); ctx.globalAlpha = 1;
}
