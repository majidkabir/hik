// The only file that knows how a frame gets onto the screen. Give it a GameView; it owns the canvas, its size and its sharpness.
import type { Art, GameView, Lang } from '../contract';
import { createArt } from '../art/index';
import { drawBoxes } from './boxes';
import { createMeter, showMeter } from './meter';

const WIDEST = 0.76, FRAME = 9 / 16; // a tablet held upright fills the screen; anything wider gets a portrait frame
const EVERY = 1000 / 60, EARLY = 2;  // milliseconds; more frames than this only cost battery
const SHARP = [2.5, 2, 1.5], TOO_SLOW = 20, ENOUGH = 120, KEY = 'hik-sharpness'; // a median frame over 20 ms: one step less sharp from the next walk on

export type Translate = Parameters<Art['render']>[2]['tr'];
export interface Look { calm: boolean; lang: Lang; tr: Translate }
export interface Stage {
  readonly surface: HTMLElement;
  /** Is it time for another picture? On a fast screen not every tick is. */
  due(now: number): boolean;
  draw(view: GameView, look: Look): void;
  /** Between two walks: the only moment when redrawing everything at another sharpness is not seen. */
  between(): void;
  sticker(id: string, size: number): HTMLElement;
}

/** `boxes`: draw plain hit boxes instead of the art. `fps`: show how long frames take. */
export function createStage(frame: HTMLElement, { boxes, fps }: { boxes: boolean; fps: boolean }): Stage {
  const art = createArt(), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { alpha: false })!;
  const size = { w: 0, h: 0, safeTop: 0, safeBottom: 0 }, walk = createMeter(), all = createMeter();
  let level = recall(), next = 0;
  frame.prepend(canvas);
  const sharpness = (): number => Math.min(SHARP[level]!, window.devicePixelRatio || 1);
  if (fps) showMeter(frame, all, sharpness);

  function fit(): void {
    const { innerWidth: W, innerHeight: H } = window, dpr = sharpness(), safe = getComputedStyle(frame);
    size.w = W / H <= WIDEST ? W : Math.round(H * FRAME); size.h = H;
    size.safeTop = parseFloat(safe.paddingTop) || 0; size.safeBottom = parseFloat(safe.paddingBottom) || 0;
    frame.style.width = `${size.w}px`; frame.style.height = `${H}px`;
    canvas.width = Math.round(size.w * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(canvas.width / size.w, 0, 0, canvas.height / H, 0, 0);
    art.resize(size.w, H, dpr);
  }
  window.addEventListener('resize', fit);
  fit();

  return {
    surface: canvas,
    due(now) {
      if (now < next - EARLY) return false;
      next = Math.max(next + EVERY, now);
      walk.frame(now); all.frame(now);
      return true;
    },
    draw(view, look) {
      if (boxes) drawBoxes(ctx, view, size.w, size.h, look.tr); else art.render(ctx, view, { ...size, ...look });
    },
    between() {
      const { median, count } = walk.read();
      walk.clear();
      if (count < ENOUGH || median <= TOO_SLOW || level === SHARP.length - 1) return;
      const was = sharpness();
      level++; remember(level);
      if (sharpness() !== was) fit();
    },
    sticker(id, edge) {
      const c = document.createElement('canvas'), dpr = Math.min(SHARP[0]!, window.devicePixelRatio || 1), pen = c.getContext('2d')!;
      c.width = c.height = Math.round(edge * dpr); c.style.width = c.style.height = `${edge}px`; c.setAttribute('aria-hidden', 'true');
      pen.scale(dpr, dpr); art.sticker(pen, id, edge);
      return c;
    },
  };
}
function recall(): number {
  try { return Math.max(0, SHARP.indexOf(Number(localStorage.getItem(KEY)))); } catch { return 0; }
}
function remember(level: number): void {
  try { localStorage.setItem(KEY, String(SHARP[level])); } catch { /* it will be found out again next time */ }
}
