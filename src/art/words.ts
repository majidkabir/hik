// The word is the hiccup. It comes out of his mouth, as big as the hold was long, and stays hanging where it was said.
// The simulation only tells us about the latest hic, so the drawing remembers the ones that are still on the screen.
import type { GameView } from '../contract';
import { powerOf } from './hik';
import { isBig, type Ride } from './juice';
import { drawText, measureText, script, unturn } from './lettering';
import { back, canvas, clamp, type Ctx, lerp, Shelf } from './pen';
import { BIRO, type Look, PAL } from './places';
import type { Cam } from './ground';

export interface Said { x: number; t: number; power: number; slip: boolean; door: boolean; big: boolean; up: number }
const PALE: Record<Look, string> = { 1: '#fffbe6', 2: '#ffffff', 3: '#a99cf5', 4: '#dfe8fc', 5: '#fffaf0', 6: '#ffffff' };
export class Words {
  list: Said[] = []; private hic = 99; private x = 0; private t = 0; private img = new Shelf<{ c: HTMLCanvasElement }>(4e6);
  clear(): void { this.img.clear(); }
  listen(v: GameView, ride?: Ride): void {
    const h = v.hik; if (v.t < this.t - 0.05 || h.x < this.x - 2) { this.list = []; this.hic = 99; }
    const born = v.t - h.sinceHic, last = this.list[this.list.length - 1];
    if (h.sinceHic < 1.5 && (h.sinceHic < this.hic - 0.02 || !last) && !(last && Math.abs(last.t - born) < 0.05)) this.list.push({ x: h.x - h.speed * h.sinceHic, t: born, power: powerOf(h), slip: false, door: h.mode === 'visit', big: isBig(h), up: ride && ride.t < h.sinceHic + 0.06 ? ride.y + 0.13 * Math.min(ride.n - 1, 5) : 0 }); // a chain climbs
    else if (last && h.sinceHic < 0.5 && h.spin > 0.02) last.slip = true;
    this.hic = h.sinceHic; this.x = h.x; this.t = v.t; this.list = this.list.filter((s) => s.x > v.camX - 3).slice(-6);
  }
  draw(ctx: Ctx, v: GameView, c: Cam, lookAt: (x: number) => Look, gy: (x: number) => number): void {
    for (const s of this.list) {
      const X = (s.x - c.camX) * c.ppm, age = v.t - s.t; if (X < -c.ppm * 2.6 || X > c.w + 20) continue;
      const em = lerp(0.76, 1.42, Math.pow(s.power, 0.85)) * (s.door ? 0.8 : s.big ? 1.62 : 1) * (c.w / 5.8), zoom = (c.ppm * 5.8) / c.w, text = s.slip ? 'KIH' : s.power < 0.22 ? 'hik' : 'HIK', look = lookAt(X), x0 = X + 0.5 * c.ppm, y0 = gy(s.x) - (s.door ? 1.2 : 1.02 + s.up) * c.ppm, tilt = s.slip ? 0.16 : -0.11;
      const edge = look === 4 ? BIRO : look === 3 ? '#0f0b38' : PAL[look].line, put = (g: Ctx, x: number, y: number, n: number, k: number): void => {
        const pen = look === 4 ? 0.2 : 0.185, rim = (2.5 * (c.w / 390) * 200) / em / 100, same = { seed: 5 + n * 3, drunk: 1.5 };
        g.save(); g.translate(x, y); g.scale(k, k); drawText(g, text[n], -rim * 0.31 * em, 0, em, { ...same, weight: pen + rim, color: edge }); drawText(g, text[n], 0, 0, em, { ...same, weight: pen, color: PALE[look] }); g.restore(); };
      const fa = script.lang === 'fa', size = em * (text === 'hik' ? 1.12 : 1), whole = { weight: look === 4 ? 0.17 : 0.155, seed: 5, drunk: 1.5 }; // in Persian the letters hold hands: one word, and the louder it is the longer it gets
      const word = (g: Ctx, x: number, y: number, k: number): void => { g.save(); g.translate(x + fw / 2, y - em * 0.3); g.scale(k, k); drawText(g, text, 0, em * 0.3, size, { ...whole, align: 'center', color: PALE[look], halo: edge, rim: (5 * (c.w / 390) * 100) / size }); g.restore(); }, fw = fa ? measureText(text, size, whole).width : 0;
      const wide = (n: number): number => (text[n].toLowerCase() === 'i' ? 0.34 : 0.6) * em, at = [0, wide(0), wide(0) + wide(1)];
      unturn(ctx, x0, x0 + (fa ? fw : at[2] + em * 0.6) * zoom, () => {
      ctx.save(); ctx.translate(x0, y0); ctx.rotate(tilt); ctx.scale(zoom, zoom); // drawn once, for the closest view
      if (age < 0.3 && !c.calm && fa) { const k = back(clamp(age / 0.16)); if (k > 0.05) word(ctx, 0, -em * 0.12 * (1 - clamp(age / 0.12)), k); }
      else if (age < 0.3 && !c.calm) for (let n = 0; n < 3; n++) { const k = back(clamp((age - n * 0.035) / 0.13)); if (k > 0.05) put(ctx, at[n] * clamp(age / 0.12), -em * 0.12 * (1 - clamp(age / 0.12)), n, k); }
      else {
        const key = text + edge + em.toFixed(0) + c.dpr; let img = this.img.get(key)?.c;
        if (!img) { img = canvas(((fa ? fw : at[2]) + em * 0.8) * c.dpr, em * (fa ? 1.8 : 1.4) * c.dpr); const g = img.getContext('2d')!; g.scale(c.dpr, c.dpr); if (fa) word(g, em * 0.1, em * 1.1, 1); else for (let n = 0; n < 3; n++) put(g, at[n] + em * 0.1, em * 1.1, n, 1); this.img.put(key, { c: img }); }
        ctx.drawImage(img, -em * 0.1, -em * 1.1, img.width / c.dpr, img.height / c.dpr);
      }
      ctx.restore(); });
    }
  }
}
