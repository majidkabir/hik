// What the drawing expects of a browser, on a machine that has none. The canvas itself is native: watch/native/canvas.c.
interface Native { size(w: number, h: number): void; image(from: Native, ...at: number[]): void; pattern(from: Native): { setScale(k: number): void; setTransform?: unknown } }
declare const __Ctx: { new (w: number, h: number): Native; prototype: Record<string, unknown> };
const all = globalThis as unknown as Record<string, unknown>;

class Sheet {
  style = {}; readonly ink = new __Ctx(0, 0); private w = 300; private h = 150; private made = false;
  get width(): number { return this.w; } set width(w: number) { this.w = w; if (this.made) this.ink.size(w, this.h); }
  get height(): number { return this.h; } set height(h: number) { this.h = h; if (this.made) this.ink.size(this.w, h); }
  getContext(): Native { if (!this.made) { this.made = true; this.ink.size(this.w, this.h); } return this.ink; }
}
class Matrix { k = 1; scale(k: number): Matrix { const m = new Matrix(); m.k = this.k * k; return m; } }
__Ctx.prototype.drawImage = function (this: Native, from: Sheet, ...at: number[]): void { this.image(from.ink, ...at); };
__Ctx.prototype.createPattern = function (this: Native, from: Sheet): unknown { const p = this.pattern(from.ink); p.setTransform = (m: Matrix) => p.setScale(m.k); return p; };
all.DOMMatrix = Matrix; all.document = { createElement: () => new Sheet() }; all.window = globalThis;
