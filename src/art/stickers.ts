// Small standing pictures: the notes and excuses on the fridge, the buttons, the icon. Drawn with the same pen and the same kit.
import type { GagId, GameView, HikView, HouseView, NearlyId, NearlyView, ObstacleId, PhotoId, ObstacleView } from '../contract';
import { drawHat, drawHik, drawMug, drawSandwich, HC, poseOf, SHOE, SOCK, stand } from './hik';
import { hole } from './ground';
import { drawHouse, visitPose } from './house';
import { drawText, local, script } from './lettering';
import { circle, clamp, type Ctx, hash, moved, noodle, parse, Pen, poly, spline } from './pen';
import { GRID, INK, PAPER, RED } from './places';
import { looksDown, waltz } from './nearly';
import { SIZE_G, STICKER_G } from './far-g';
import { drawObstacle, drips, type Env, jogger } from './things';
import { drawFetched, FETCH } from './wishes';

const GAGS: Record<GagId, [HouseView['phase'], number, number, number]> = { // phase, p, middle and width of the picture in cm
  overRoof: ['tag', 0.13, 165, 700], spoon: ['approach', 0.3, 100, 540], turnsRound: ['approach', 0.95, 90, 500], doormat: ['tag', 0.1, 165, 580], straightThrough: ['tag', 0.31, 235, 540], withThePost: ['tag', 0.25, 230, 660], houseHasIt: ['tag', 0.1, 165, 650], otherSide: ['tag', 0.12, 40, 560],
  birdBox: ['approach', 0.95, -30, 210], highDoor: ['turn', 0.55, 90, 540], goodEvening: ['approach', 0.95, 100, 540], lace: ['tag', 0.34, 270, 600] };
/** What happens to him, with what, which drawing of it, how far through; middle, width and pavement of the picture. */
const NEARLY: Record<NearlyId, [ObstacleId, number, number, number, number, number]> = { belly: ['barrier', 0, 0.3, 15, 235, 0.06], waltz: ['jogger', 2, 0.5, 25, 270, 0.06], look: ['undrawn', 0, 0, 3, 190, 0.34], duckling: ['ducks', 2, 0.5, 105, 250, 0.2], ear: ['lamp', 1, 1, 60, 390, 0.05] };
const THINGS: Record<ObstacleId, [number, number, number]> = { ...SIZE_G, kerb: [0.3, 0, 0.2], bin: [0.7, 0, 1], lamp: [0.6, 0.7, 3.4], washing: [1.8, 2, 3.4], bikes: [3, 0, 1], hammock: [2.4, 1.05, 3.4], undrawn: [1.2, 0, 0], cone: [0.5, 0, 0.7], barrier: [0.3, 0, 1.6], crossout: [0.9, 0, 1.5], ducks: [2, 0, 0.35], jogger: [0.5, 0, 1.25], cat: [0.5, 0, 0.25], sprinkler: [1, 0, 0.3], skateboard: [0.8, 0, 0.12], pigeons: [1.6, 0, 0.3], dog: [0.4, 0, 0.3], mattress: [1.9, 0, 0.34], football: [1.1, 0, 0.95], puddle: [1.4, 0, 0.05], cyclist: [1.75, 0, 1.75], yawn: [0.65, 0, 1.75], hose: [2.2, 0, 0.34], parrot: [0.9, 0, 0.3], cement: [2, 0, 0.05], newspaper: [0.6, 0, 0.3], squeak: [0.46, 0, 0.32], mower: [0.6, 0, 0.5], letterbox: [0.46, 0, 1.2], leaves: [1.2, 0, 0.8], kite: [1.75, 0.66, 0.9], cure: [2.4, 0.7, 5], gate: [1.2, 0, 2.4], pram: [1.05, 0, 1.05], trolley: [0.95, 0, 0.8], crossing: [2.05, 0, 0.8], seesaw: [2.6, 0, 0.84], flowers: [1.6, 0, 0.78], watchman: [1.4, 0, 0.55], sofa: [2.6, 0, 1.3], lead: [2.1, 0, 1.25], alarm: [2.3, 0, 1.2], beachball: [0.6, 0, 0.6], boom: [2.65, 0.74, 0.88], trampoline: [1.6, 0, 0.5], balloons: [0.5, 0, 0.3], underpass: [1.5, 0, 2.6], bags: [0.7, 0, 1.6], scaffold: [10, 0, 1.5], stairs: [3.6, 0, 0.18], blower: [4.8, 0, 1.5], scooters: [0.75, 0, 0.55], bucket: [2.1, 0.69, 3.2], geese: [2.1, 0, 0.5], photo: [1.1, 0, 1.8], duckling: [0.3, 0, 0.26], garage: [1.3, 0.7, 2.5], drone: [0.8, 1.75, 2.6], bus: [5.2, 0, 2.5], otherhik: [0.5, 0, 1.35], paperboy: [1.3, 0, 1.3], steam: [0.7, 0, 0.5], swing: [1.8, 0, 2.2], gnomes: [3, 0, 0.95], fog: [2.4, 0, 1.4], statue: [0.7, 0, 1], lampsabed: [2.4, 0, 0.55], moon: [1.3, 0.7, 2], hand: [0.7, 0, 1], everything: [3, 0, 3], preben: [1.6, 0, 3.5], desk: [1.4, 0, 0.9], eraser: [1, 0, 2.1], joggerwalks: [0.5, 0, 1.15], house: [6.2, 0, 3.9], scarecrow: [0.5, 0, 2.2], musician: [0.9, 0, 1.85], owl: [0.5, 0, 2.3], cold: [1.4, 0, 2.7], zebra: [2.8, 0, 1.6], gum: [0.3, 0, 0.07], queue: [3.5, 0, 1.6], neon: [3.6, 0, 3.3], marathon: [1.7, 0, 1.25], arcade: [10, 0, 3.3], walkway: [8, 0, 0.12], carpet: [12, 0, 0.3], plank: [4, 0, 0.05], bubble: [1.5, 0, 1.5], band: [0.8, 0, 1.5], fountain: [3.2, 0, 1], castle: [3.6, 0, 0.5], feather: [0.9, 0, 0.3], revolving: [1.7, 0, 2.4], springs: [0.66, 0, 0.4], followers: [0.65, 0, 0.7], icecream: [3.4, 0, 2.95], wind: [0.4, 0, 2.9], skates: [0.8, 0, 0.33], drum: [3.2, 0, 0.52], roofs: [3.9, 0, 1.35], film: [4.3, 0, 2.5] };
const hikAt = (o: Partial<HikView>): HikView => ({ x: 0, y: 0, vy: 0, speed: 3, mode: 'walk', holding: false, hold: 0, holdLimit: 1.35, strain: 0, hitH: 0.85, stride: 1, airT: 0, spin: 0, sinceHic: 9, sinceLand: 9, slope: 0, hatOff: 0, sandwich: false, safe: 0, ...o });
/** Band C: how he stood when the flash went. */
const SHOTS: Record<PhotoId, Partial<HikView>> = {
  walk: {}, feels: { due: 0.33 }, knees: { holding: true, hold: 0.45, hitH: 0.6 }, shaking: { holding: true, hold: 1.25, strain: 0.85, hitH: 0.6 }, up: { mode: 'air', airT: 0.12, y: 0.6, vy: 6, sinceHic: 0.08 }, high: { mode: 'air', airT: 0.5, y: 2.4, vy: 0.5 },
  top: { mode: 'air', airT: 0.5, y: 1, vy: 0 }, down: { mode: 'air', airT: 0.8, y: 0.8, vy: -6 }, landed: { sinceLand: 0.06, sinceHic: 0.6 }, slipped: { mode: 'air', airT: 0.4, y: 1.1, vy: 1, spin: 2.2 }, cones: { hats: 2 }, bare: { bare: true },
};
const env = (lw: number): Env => ({ lw, t: 0.4, step: 0, calm: true, night: 1, hikDx: 1, tr: (k) => (k === 'wordBin' ? local('BIN') : k === 'booSheet' ? local('BOO') : k), ink: INK, biro: false });

export const STICKERS = [...Object.keys(GAGS), ...Object.keys(THINGS), ...Object.keys(NEARLY), 'oneEye', 'dejaVu', 'words', 'lean', 'slipped', 'water', 'sandwich', 'gear', 'fridge', 'pause', 'play', 'back', 'hik', 'house', 'x', 'o', 'magnet', 'icon', 'icon-source'];

export function drawSticker(ctx: Ctx, id: string, size: number): void {
  const p = new Pen(ctx); p.amp = 0; p.fine = size > 300 ? 4 : size > 130 ? 2 : 1; ctx.save();
  // cm box -> size. cx is the middle, y0 the pavement line, span the width shown
  const frame = (cx: number, span: number, low = 0.1): number => { const k = size / span; ctx.translate(size / 2 - cx * k, size * (1 - low)); ctx.scale(k, k); return clamp((1.9 / k) * Math.max(1, size / 110), 2.4, 11); };
  const floor = (x0: number, x1: number, lw: number): void => { p.halo = 0; p.begin(2); p.line({ closed: false, p: [x0, 1, x0 * 0.6 + x1 * 0.4, 0, x0 * 0.3 + x1 * 0.7, 2, x1, 0] }, lw * 1.2); };
  if (id.startsWith('photo.')) { // band C: a small square picture with a white edge, and him in it, in whatever pose that was
    const pose = SHOTS[id.slice(6) as PhotoId], k = size / 100; ctx.scale(k, k); const lw = clamp(3.4 * Math.max(1, 68 / size), 3.2, 5); p.ink = INK; p.begin(3); p.shape(poly([5, 4, 95, 5, 96, 96, 4, 95]), '#fff', lw); p.fill(poly([12, 11, 88, 12, 88, 78, 12, 77]), '#ffe9a8');
    ctx.save(); ctx.beginPath(); ctx.rect(12, 11, 76, 67); ctx.clip(); const y = pose.y ?? 0; ctx.translate(50, 75 - Math.min(9, y * 6)); ctx.scale(0.43, 0.43); if (!y) p.line(poly([-90, 1, 90, 0], false), lw * 1.6); p.begin(9); const o = poseOf(hikAt(pose), true, 0, { oneEye: false, family: 0, face: 1.05 }); if (pose.bare) o.noHat = true; drawHik(p, o, lw * 1.6); ctx.restore(); ctx.restore(); return;
  }
  if (id in GAGS) {
    ctx.beginPath(); ctx.rect(0, 0, size, size); ctx.clip(); const gag = id as GagId, [phase, k, mid, span] = GAGS[gag], s = phase === 'tag' ? 0.35 + k * 2.25 : phase === 'turn' ? k * 0.35 : 0, f = clamp(s / 1.2), rel = phase === 'approach' ? -0.75 : -0.6 + 5.1 * f + Math.max(0, s - 1.2) * 3.6;
    const over = phase !== 'approach', under = ['doormat', 'houseHasIt', 'otherSide'].includes(gag), high = gag === 'straightThrough' ? 0.9 : under ? 0 : 5;
    const h: HouseView = { x: 0, gag, phase, p: k, keyCm: phase === 'approach' ? 30 : undefined }, hik = hikAt({ mode: 'visit', x: rel, y: over ? 4 * high * f * (1 - f) : 0, vy: (0.5 - f) * 30, airT: f, speed: 1 }), v = { t: 0.3, hik, house: h, night: 1, tricks: [], obstacles: [] } as unknown as GameView;
    const lw = frame(mid, span, 0.09), e = env(lw); floor(mid - span * 0.48, mid + span * 0.48, lw);
    const o = poseOf(hik, true, 0, { oneEye: false, family: 0, face: 1.05 }), r = visitPose(o, v, h, true); p.ink = INK; p.begin(3); drawHouse(p, h, v, e, 'back');
    if (!r.hide) { ctx.save(); ctx.translate((rel + r.dx) * 100, -r.y * 100); p.begin(9); drawHik(p, o, lw * 0.9); ctx.restore(); } p.begin(4); drawHouse(p, h, v, e, 'front');
  } else if (id in NEARLY) {
    const [by, way, z, mid, span, low] = NEARLY[id as NearlyId], [w, lo, hi] = THINGS[by], lw = frame(mid, span, low), e = env(lw), n: NearlyView = { id: id as NearlyId, way, p: z, t: z, x: 0, w, top: hi, after: id === 'ear' ? 0.1 : undefined };
    const o: ObstacleView = { key: 3, id: by, x: 0, w, lo, hi, t: 0.35, act: 1, nearly: n, startled: id === 'ear' ? 0.9 : undefined }, me = hikAt({ x: 0, mode: 'air', nearly: n }), pose = poseOf(me, true, 0, { oneEye: false, family: 0, face: 1.05 });
    const him = (x: number, y: number): void => { ctx.save(); ctx.translate(x, -y); p.begin(9); drawHik(p, pose, lw * 0.95); ctx.restore(); };
    if (id === 'look') { looksDown(pose, 0.6, 0, true); hole(ctx, p, -52, 58, 0, 0, 60, INK, lw / 2.4); p.line(poly([-90, 0, -52, 0], false), lw * 1.3); p.line(poly([58, 0, 96, 0], false), lw * 1.3); him(0, 0); }
    else if (id === 'waltz') { floor(-60, 110, lw); ctx.translate(25, 0); waltz(p, n, pose, lw, true, (turned, arms) => { ctx.save(); if (turned) ctx.scale(-1, 1); ctx.translate(-25, 0); jogger(p, o, e, arms); ctx.restore(); }); }
    else { floor(mid - span * 0.42, mid + span * 0.42, lw); p.begin(7); drawObstacle(p, o, e); if (id === 'belly') him(15, 127); if (id === 'duckling') him(160, 46); if (id === 'ear') { Object.assign(pose, poseOf(hikAt({ mode: 'air', y: 0.7, vy: 6, airT: 0.12, sinceHic: 0.1 }), true, 0, { oneEye: false, family: 0, face: 1.05 })); him(30, 40); } }
  } else if (id in THINGS || ['oneEye', 'dejaVu', 'words', 'lean', 'slipped'].includes(id)) {
    const thing = (t: ObstacleId, o: Partial<ObstacleView> = {}): ObstacleView => ({ key: 3, id: t, x: 0, w: THINGS[t][0], lo: THINGS[t][1], hi: THINGS[t][2], t: 0.2, act: 1, ...o });
    const at = (x: number, f: () => void): void => { ctx.save(); ctx.translate(x, 0); p.begin(5); f(); ctx.restore(); };
    if (id === 'undrawn') { const lw = frame(60, 200, 0.46); p.fill(poly([-38, 0, 158, 0, 158, 84, -36, 86]), '#d8c0f2'); hole(ctx, p, 2, 118, 0, 0, 66, INK, lw / 2.4); p.line(poly([-38, 0, 0, 0], false), lw * 1.3); p.line(poly([120, 0, 158, 0], false), lw * 1.3); at(-14, () => drawHat(p, 0, -8, 0.1, lw)); }
    else if (id === 'words') { const lw = frame(50, 130, 0.2); at(8, () => drawObstacle(p, thing('bin', { word: true, w: 0.84, hi: 0.9 }), env(lw))); }
    else if (id === 'oneEye') { const lw = frame(70, 190); at(10, () => drawObstacle(p, thing('bin', { act: 0 }), env(lw))); ctx.globalAlpha = 0.35; at(78, () => { ctx.translate(0, -9); drawObstacle(p, thing('bin', { act: 0 }), env(lw)); }); ctx.globalAlpha = 1; floor(-10, 84, lw); }
    else if (id === 'dejaVu') { const lw = frame(75, 190, 0.3); at(0, () => drawObstacle(p, thing('cone', { act: 0 }), env(lw))); at(50, () => drawObstacle(p, thing('cone', { act: 0 }), env(lw))); at(103, () => { drawObstacle(p, thing('cone', { act: 1 }), env(lw * 1.5)); drips(p, thing('cone'), env(lw * 0.9)); }); floor(-6, 160, lw); }
    else if (id === 'lean') { ctx.scale(size / 60, size / 60); ctx.translate(27, 36); drawMug(p, 0, 0, 0.42, 2.6); ctx.restore(); return; }
    else if (id === 'slipped') { const lw = frame(0, 170, 0.12); p.begin(5); const o = poseOf(hikAt({ holding: true, hold: 1.3, strain: 1, hitH: 0.6 }), true, 0, { oneEye: false, family: 0, face: 1.05 }); drawHik(p, o, lw); }
    else { const t = id as ObstacleId, B: Record<string, [number, number]> = { ...STICKER_G, kerb: [15, 60], bin: [35, 130], lamp: [64, 330], washing: [90, 330], bikes: [150, 330], hammock: [120, 420], cone: [25, 100], barrier: [15, 185], crossout: [45, 170], ducks: [100, 230], jogger: [25, 150], cat: [25, 90], sprinkler: [50, 150], skateboard: [40, 120], pigeons: [80, 200], dog: [30, 220], mattress: [95, 260], football: [45, 300], puddle: [70, 200], cyclist: [88, 320], yawn: [32, 330], hose: [110, 300], parrot: [45, 420], cement: [100, 260], newspaper: [30, 260], squeak: [23, 110], mower: [30, 130], letterbox: [23, 200], leaves: [65, 200], kite: [150, 420], cure: [170, 330], gate: [60, 330], pram: [52, 170], trolley: [48, 160], crossing: [100, 330], seesaw: [130, 330], flowers: [80, 220], watchman: [100, 260], sofa: [130, 360], lead: [105, 260], alarm: [115, 330], beachball: [30, 150], boom: [120, 340], trampoline: [190, 480], balloons: [20, 520], underpass: [130, 560], bags: [30, 330], scaffold: [300, 760], stairs: [180, 430], blower: [300, 520], scooters: [38, 130], bucket: [105, 330], geese: [105, 250], photo: [60, 260], duckling: [16, 80], garage: [65, 330], drone: [0, 330], bus: [260, 560], otherhik: [25, 150], paperboy: [65, 190], steam: [35, 150], swing: [90, 300], gnomes: [165, 340], fog: [35, 130], statue: [35, 170], lampsabed: [120, 280], moon: [65, 260], hand: [60, 330], everything: [150, 420], preben: [80, 400], desk: [70, 260], eraser: [70, 330], joggerwalks: [25, 170], house: [300, 760], scarecrow: [40, 330], musician: [45, 260], owl: [25, 330], cold: [70, 360], zebra: [140, 330], gum: [15, 90], queue: [175, 400], neon: [180, 420], marathon: [85, 240], arcade: [500, 1100], walkway: [400, 900], carpet: [600, 1300], plank: [200, 500], bubble: [75, 220], band: [40, 210], fountain: [160, 400], castle: [180, 440], feather: [45, 330], revolving: [85, 330], springs: [33, 130], followers: [32, 110], icecream: [170, 480], wind: [20, 400], skates: [40, 100], drum: [160, 380], roofs: [195, 420], film: [215, 440] }; const [cx, sp] = B[t], lw = frame(cx, sp, t === 'ducks' ? 0.32 : 0.08); floor(cx - sp * 0.42, cx + sp * 0.42, lw); p.begin(7); drawObstacle(p, thing(t, { act: t === 'kerb' || t === 'bin' ? 0 : t === 'hammock' ? 1 : 1, fallen: t === 'bikes' ? [1, 1, 0.8, 0.4, 0.1, 0] : undefined }), env(lw)); }
  } else {
    const u = size / 100; ctx.scale(u, u); const lw = size < 60 ? 6.4 : 5; p.begin(6);
    const thing = FETCH.find((q) => q === id); if (thing) { ctx.translate(50, 50); drawFetched(p, thing, 0, 0, lw / 1.9, 0, 1.9); ctx.restore(); return; }
    switch (id) {
      case 'gear': { const q: number[][] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + 0.12, r = i % 2 ? 41 : 30 + hash(i, 2) * 3, d = 0.13; q.push([50 + Math.cos(a - d) * r, 50 + Math.sin(a - d) * r, 1], [50 + Math.cos(a + d) * r, 50 + Math.sin(a + d) * r, 1]); } p.shape(spline(q, true), '#ffd23c', lw); p.shape(circle(51, 50, 12), PAPER, lw); break; } // a cog with one tooth too many
      case 'fridge': p.shape(poly([22, 8, 78, 6, 80, 90, 21, 91]), '#fff', lw); p.line(poly([22, 37, 79, 36], false), lw); p.line(poly([31, 17, 31, 29], false), lw * 1.1); p.line(poly([31, 46, 32, 64], false), lw * 1.1); p.shape(poly([46, 45, 68, 47, 66, 68, 44, 66]), '#ffd23c', lw * 0.8); p.fill(circle(57, 47, 5), RED); p.line(poly([28, 91, 28, 97], false), lw); p.line(poly([72, 90, 72, 97], false), lw); break;
      case 'pause': p.shape(poly([26, 18, 42, 16, 44, 84, 27, 83]), INK, 2); p.shape(poly([58, 17, 74, 19, 73, 83, 57, 85]), INK, 2); break;
      case 'play': { // his feet, about to
        ctx.translate(45, 80); ctx.scale(1.75, 1.75); const w = lw / 1.75; p.tube(noodle(-12, -36, -11, -8, 5), 7, HC.pink, w * 0.8); p.tube(noodle(6, -36, 13, -12, 6), 7, HC.pink, w * 0.8);
        p.shape(moved(parse(SOCK), -11, -2, 0.1, -1, 1), '#fff', w); p.line(moved(parse('-4,-5 5,-5.5'), -11, -2, 0.1, -1, 1), w * 1.2, HC.green); p.line(moved(parse('-5,0 4,-0.5'), -11, -2, 0.1, -1, 1), w * 1.2, HC.green);
        p.shape(moved(parse(SHOE), 13, -7, -0.35), HC.shoe, w); p.line(moved(parse('-7,5 7,5.5 20,5'), 13, -7, -0.35), w, '#fff'); p.line(moved(parse('2,-3 9,-8 10,-1 15,-5'), 13, -7, -0.35), w * 0.8, '#fff'); break;
      }
      case 'back': p.line(parse('88,52 60,46 22,51'), lw * 1.7); p.line(parse('44,24 30,40 16,51! 32,62 46,80'), lw * 1.7); break;
      case 'x': p.line(parse('16,18 50,50 86,84'), 14, RED); p.line(parse('84,16 50,50 14,86'), 14, RED); break;
      case 'o': p.line(circle(50, 50, 35, 32), 13, RED); break;
      case 'magnet': magnet(p, magnets++ % 8, lw * 1.25); break;
      case 'sandwich': ctx.translate(50, 44); drawSandwich(p, 0, 0, 3, lw); break;
      case 'water': ctx.translate(50, 52); ctx.scale(2, 2); p.shape(parse('-13,-19! 13,-19! 10,18! -10,18! z'), '#f0fbff', lw / 2); p.fill(poly([-11, -7, 11.5, -7, 9, 16, -9, 16]), '#35b6ff'); break;
      case 'hik': { ctx.scale(0.62, 0.62); ctx.translate(80, 152); drawHik(p, stand(), size > 200 ? 3.4 : 4.4); break; }
      case 'house': { ctx.scale(0.235, 0.235); ctx.translate(46, 408); const h: HouseView = { x: 0, gag: 'overRoof', phase: 'waiting', p: 0 }; drawHouse(p, h, { t: 0, hik: hikAt({ x: -4 }), house: h } as unknown as GameView, env(13), 'back'); break; }
      case 'icon': icon(ctx, p); break;
      case 'icon-source': p.fine = 6; about(ctx, p, 1.02); break; // see-through, for tools/store-icon.py
      default: p.shape(circle(50, 50, 30), '#ffd23c', lw); drawText(ctx, '?', 50, 68, 56, { align: 'center' });
    }
  }
  ctx.restore();
}
// eight of them, handed out in turn. Nobody buys the same magnet twice
let magnets = 0;
function magnet(p: Pen, k: number, w: number): void {
  const F = (s: string, c: string): void => p.shape(parse(s), c, w), L = (s: string, c = INK, m = 1): void => p.line(parse(s), w * m, c);
  switch (k) {
    case 0: p.shape(circle(50, 50, 34), RED, w); L('34,40 42,32 52,30', '#fff', 1.2); break;
    case 1: F('12,40 30,64 60,68 88,44 90,58 68,88 34,86 10,58 z', '#ffd400'); L('86,42 92,34'); L('28,70 50,78 70,72', '#c98200', 0.8); break; // a banana
    case 2: F('22,34 10,24 14,42 24,48 26,74 40,90 60,90 74,74 76,48 86,42 90,24 78,34 64,22 36,22 z', '#fff'); p.fill(circle(38, 48, 7), INK); F('32,68 50,62 68,68 66,86 34,86 z', '#ff9dbd'); p.fill(circle(64, 46, 4), INK); p.fill(circle(43, 76, 3), INK); p.fill(circle(57, 76, 3), INK); break; // a cow
    case 3: if (script.lang === 'fa') { drawText(p.ctx, 'H', 52, 78, 104, { weight: 0.21, align: 'center', color: '#2742e8', halo: INK, rim: 11, drunk: 0, seed: 3 }); break; } drawText(p.ctx, 'H', 50, 86, 100, { weight: 0.34, align: 'center', color: INK, drunk: 0, seed: 3 }); drawText(p.ctx, 'H', 50, 86, 100, { weight: 0.22, align: 'center', color: '#2742e8', drunk: 0, seed: 3 }); break;
    case 4: p.shape(circle(50, 56, 33, 26), '#00a86b', w); F('28,36 34,18 46,32 z', '#00a86b'); F('72,36 66,18 54,32 z', '#00a86b'); p.fill(circle(38, 50, 4), INK); p.fill(circle(62, 50, 4), INK); L('34,66 50,72 66,66'); break; // a frog, or a cat
    case 5: p.shape(circle(50, 50, 35), '#ffd23c', w); p.shape(circle(50, 50, 12), PAPER, w); for (const q of ['26,34 32,40', '70,28 66,36', '76,60 68,62', '34,74 38,66']) L(q, '#f5222d', 1.1); break; // a ring cake
    case 6: F('50,84 16,48 24,22 44,24 50,36 58,22 78,24 84,48 z', '#ff5b8f'); L('28,40 34,32', '#fff', 1.2); break;
    default: F('30,84! 26,76 46,20 54,20 74,76 72,84! z', HC.hat); p.fill(poly([35, 56, 65, 56, 60, 40, 40, 40]), '#fff'); F('16,82! 84,80! 86,92! 15,93! z', HC.hat);
  }
}
// 100 x 100, full bleed: the second before
function icon(ctx: Ctx, p: Pen): void {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 100, 100); ctx.clip();
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, 100, 100); ctx.strokeStyle = GRID; ctx.lineWidth = 0.5; ctx.beginPath(); for (let i = 0; i < 14; i++) { ctx.moveTo(i * 8 + 3, 0); ctx.lineTo(i * 8 + 3, 100); ctx.moveTo(0, i * 8 + 5); ctx.lineTo(100, i * 8 + 5); } ctx.stroke();
  // coloured in round him, one stroke after the other, missing the corner
  p.begin(4); p.amp = 0.6; for (let i = 0; i < 17; i++) { const o = -58 + i * 11, a = i < 3 ? 34 - i * 9 : -20 + 9 * hash(i, 1), b = i > 14 ? 74 - (i - 14) * 14 : 118 - 9 * hash(i, 2); p.line({ closed: false, p: [o + 62 - a * 0.42 + 20, a, o + 62 - (a + b) * 0.21 + 20, (a + b) / 2, o + 62 - b * 0.42 + 20, b] }, 13.4, i % 3 === 1 ? '#ffc81f' : '#ffd23c', 0.9); }
  p.amp = 0; ctx.translate(-25, -25); ctx.scale(1.5, 1.5); about(ctx, p, 1.02); ctx.restore();
}
// in a square of 100, the face in the middle two thirds: he will not be able to hold it, and the hat knows
function about(ctx: Ctx, p: Pen, lw: number): void {
  const o = stand(); o.held = 0.75; o.body = 74; o.legs = 10; o.wide = 1.56; o.cheekL = 17; o.cheekR = 15; o.face = 1.62; o.red = 0.5; o.noArms = true; o.eyes = 'pop'; o.mouth = 'puff'; o.lookX = 0; o.lookY = -0.35; o.noMug = true; o.hat = [3, 7, 0.22];
  ctx.save(); ctx.translate(49.6, 99); ctx.scale(0.6, 0.6); p.begin(7); drawHik(p, o, lw * 3.7); ctx.restore();
}
