// What the drawing expects of a browser, on a machine that has none. The canvas itself is native: watch/native/canvas.c.
interface Native { size(w: number, h: number): void; image(from: Native, ...at: number[]): void; pattern(from: Native): { setScale(k: number): void; setTransform?: unknown } }
declare const __Ctx: { new (w: number, h: number): Native; prototype: Record<string, unknown> };
/** Lets go of a picture, for the other thread, and takes one that the other thread has let go of. */
declare const __give: (of: Native) => number, __take: (n: number) => Native;
const all = globalThis as unknown as Record<string, unknown>;

class Sheet {
  style = {}; private made = false;
  constructor(readonly ink = new __Ctx(0, 0), private w = 300, private h = 150) {}
  get width(): number { return this.w; } set width(w: number) { this.w = w; if (this.made) this.ink.size(w, this.h); }
  get height(): number { return this.h; } set height(h: number) { this.h = h; if (this.made) this.ink.size(this.w, h); }
  keep(): void { this.made = true; }
  getContext(): Native { if (!this.made) { this.made = true; this.ink.size(this.w, this.h); } return this.ink; }
}
export const give = (of: HTMLCanvasElement): [number, number, number] => { const s = of as unknown as Sheet, w = s.width, h = s.height; s.getContext(); return [__give(s.ink), w, h]; };
export const take = ([n, w, h]: [number, number, number]): HTMLCanvasElement => { const s = new Sheet(__take(n), w, h); s.keep(); return s as unknown as HTMLCanvasElement; };
class Matrix { k = 1; scale(k: number): Matrix { const m = new Matrix(); m.k = this.k * k; return m; } }
__Ctx.prototype.drawImage = function (this: Native, from: Sheet, ...at: number[]): void { this.image(from.ink, ...at); };
__Ctx.prototype.createPattern = function (this: Native, from: Sheet): unknown { const p = this.pattern(from.ink); p.setTransform = (m: Matrix) => p.setScale(m.k); return p; };
all.DOMMatrix = Matrix; all.document = { createElement: () => new Sheet() }; all.window = globalThis;
