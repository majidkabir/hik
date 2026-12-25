// Somebody else got this far (?beat=397): a flag on a crooked pole on the garden wall, made of the same stuff as his sock. When it has been passed it turns round, and on the back it says what it thinks of that.
import type { GameView, Lang } from '../contract';
import { type Cam } from './ground';
import { drawText, layout, needsPersian, type TextOpts } from './lettering';
import { clamp, type Ctx, type Pen, poly, seg, smooth, spline } from './pen';
import { BIRO, INK, isBiro, type Look } from './places';
import { persianDigits } from '../content/strings';

const WALL = 0.94, SIGN = 7, STAYS = 2.7; // metres, and seconds that it comes along when it has been passed: it stands on the wall, where nothing can be mistaken for something in the way; and near the beginning a small one says how far it is
const label = (n: number, lang: Lang): string => (lang === 'fa' ? `${persianDigits(String(n))} متر` : `${n} m`);

export function drawFlag(ctx: Ctx, p: Pen, c: Cam, v: GameView, o: { lang: Lang; tr: (k: string) => string }, lookAt: (px: number) => Look): void {
  const beat = v.beat; if (!beat) return; const at = (x: number): number => (x - v.camX) * c.ppm, was = { halo: p.halo, mono: p.mono, ink: p.ink, amp: p.amp, paper: p.paper };
  p.halo = 0; p.amp = 0;
  const put = (x: number, k: number, f: (ink: string) => void): void => { const X = at(x); if (X < -170 || X > c.w + 170) return; const look = lookAt(X), ink = isBiro(look) ? BIRO : INK; p.ink = ink; p.mono = ''; p.paper = '#fff'; ctx.save(); ctx.translate(X, c.ground - WALL * c.ppm); ctx.scale(c.ppm / 100 * k, c.ppm / 100 * k); f(ink); ctx.restore(); };
  if (beat.n > SIGN * 3) put(SIGN, 1, ink => { p.begin(4); p.shape(poly([-4, 2, -5, -112, 3, -113, 4, 2]), '#b9773c', 4); p.shape(poly([-62, -104, 44, -108, 72, -86, 45, -62, -61, -65]), '#fff', 4.4); text(ctx, label(beat.n, o.lang), -4, -73, 34, 96, ink); });
  const gone = beat.since, along = gone === undefined ? beat.n : v.camX + (c.calm || gone > 0.45 ? 0.28 : beat.n - v.camX + (0.28 - beat.n + v.camX) * smooth(gone / 0.45)) - (gone > STAYS ? 6 * (gone - STAYS) ** 2 : 0); // it pulls itself up and hops along for a bit: it would like to have a word
  put(along, 1, ink => {
    const since = beat.since, hop = c.calm || since === undefined || since > STAYS ? 0 : Math.abs(Math.sin(since * 8)) * 26 * smooth(since / 0.3), calm = c.calm, t = calm ? 0 : v.t, turn = since === undefined ? 0 : calm ? 1 : smooth(seg(since, 0.1, 0.55)), droop = since === undefined ? 0 : smooth(seg(since, 1.1, 1.5)), nod = calm || since === undefined ? 0 : Math.sin(since * 11) * 0.12 * Math.exp(-since * 2.2);
    ctx.translate(0, -hop); ctx.rotate(0.085 + nod + droop * 0.13); p.begin(7); p.shape(poly([-5, 4, -6, -236, 4, -237, 5, 4]), '#b9773c', 4.4); p.shape(spline([[-8, -238], [0, -248], [8, -238], [0, -231]], true), '#ff5b04', 4);
    const face = Math.cos(turn * Math.PI), W = 146 * Math.max(0.06, Math.abs(face)), wave = (x: number): number => Math.sin(t * 5 - x * 0.03) * 5 * (x / 146) + droop * x * 0.16, top = (x: number): number => -232 + wave(x), low = (x: number): number => -146 + wave(x), xs = [0, 0.25, 0.5, 0.75, 1].map(q => 4 + q * W);
    const cloth = spline([...xs.map((x, i) => [x, top(x), i % 4 ? 0 : 1]), ...[...xs].reverse().map((x, i) => [x, low(x), i % 4 ? 0 : 1])], true); p.begin(8); p.shape(cloth, '#fff', 4.6);
    for (const q of [0.11, 0.89]) p.line(spline(xs.map(x => [x, top(x) + (low(x) - top(x)) * q]), false), 7, isBiro(lookAt(at(beat.n))) ? BIRO : '#00884f');
    if (Math.abs(face) > 0.3) { ctx.save(); ctx.translate(4 + W / 2, wave(W / 2)); ctx.transform(1, droop * 0.16, 0, 1, 0, 0); ctx.scale(Math.abs(face), 1); text(ctx, face > 0 ? label(beat.n, o.lang) : o.tr('flagBack'), 0, -174, 47, 122, ink); ctx.restore(); }
  });
  Object.assign(p, was);
}
function text(ctx: Ctx, s: string, x: number, y: number, size: number, wide: number, color: string): void { const o: TextOpts = { weight: 0.17, color, align: 'center', seed: 5, drunk: 0.6 }, q = clamp(size * wide / layout(s, size, o).width, 10, size) * (needsPersian(s) ? 0.92 : 1); drawText(ctx, s, x, y, q, o); }
