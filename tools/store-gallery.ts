// The ten pictures of the App Store page: one long street (docs/STOREFRONT.md). Used by store-gallery.py. The paper is tools/store-stage.ts, the big letters are tools/store-letters.ts.
// Units: 440 x 956, the pavement begins at 770. The caption stands where the game writes, too: on the pavement.
import type { Pose } from '../src/art/hik';
import { drawGiant, type GiantOptions } from './store-letters';
import { H, Stage, type StreetOptions, W } from './store-stage';

interface Told { lang: string; captions: string[] }
const FAR = { tall: 2.1 }; // only the near side of the street
const BOARD = { face: '#fffdf4', mark: '#f1e3c4' };
const on = (o: StreetOptions, scale: number): Stage => new Stage(o, scale);

const HOLDS: Partial<Pose> = { held: 1, mouth: 'puff', eyes: 'squeeze', body: 47, legs: 14, wide: 1.32, cheekL: 15, cheekR: 14, red: 0.8, hat: [1, 14, 0.12], handL: [-14, 6], handR: [18, 6] };

type Picture = (k: number, t: Told) => Stage;
const PICTURES: Picture[] = [
  // 1. H. He holds it in, and the letter has to give way
  k => { const s = on({ place: 1, ...FAR }, k), o: GiantOptions = { x: 212, y: 770, h: 640, w: 362, fat: 0.78, bulge: 0.8, at: 0.7, ...BOARD };
    drawGiant(s.p, 'H', o); s.him(216, 478, 3.35, HOLDS); for (const [x, y, a] of [[22, 250, -2.7], [14, 292, 3.1], [22, 334, 2.8], [430, 250, -0.4], [434, 292, 0], [428, 334, 0.35]] as const) s.dash(x, y, a); return s; },
  // 2. I. It gets out. His nose is the dot
  k => { const s = on({ place: 2, ...FAR }, k); s.behind(() => s.him(212, 1030, 6.2, { mouth: 'roar', roar: 1.5, eyes: 'pop', red: 0.4, body: 118, legs: 30, wide: 1.25, hat: [4, 5, 0.16], noArms: true }));
    drawGiant(s.p, 'I', { x: 236, y: 776, h: 306, lean: 0.04, ...BOARD, lw: 10, deep: 0.07 }); return s; },
  // 3. K. He has hit it. Only his hat got home
  k => { const s = on({ place: 3, ...FAR }, k); drawGiant(s.p, 'K', { x: 196, y: 770, h: 640, w: 372, fat: 0.8, ...BOARD });
    s.him(318, 528, 2.6, { eyes: 'cross', mouth: 'wavy', noHat: true, footL: [-30, 12, 0.7], footR: [24, 14, -0.3], handL: [-30, 20], handR: [26, 30], legs: 20 }, 0.3); s.house(166, 770, 0.62, { lookX: -1, lookY: -0.6, lid: 0 }); s.hat(196, 500, 1.6, 0.3); return s; },
];

const shoot = (o: { n: number; scale: number } & Told): string => { const s = PICTURES[o.n - 1]!(o.scale, o); s.caption(o.captions[o.n - 1]!); return s.png(); };
void H; void W;
Object.assign(window, { shoot, count: PICTURES.length, ready: true });
