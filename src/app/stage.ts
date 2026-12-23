// The only file that knows how a frame gets onto the screen. Give it a GameView; it owns the canvas, its size and its sharpness.
import type { Art, GameView, Lang } from '../contract';
import { createArt } from '../art/index';
import { drawBoxes } from './boxes';

const SHARPEST = 2.5, WIDEST = 0.76, FRAME = 9 / 16; // a tablet held upright fills the screen; anything wider gets a portrait frame

export type Translate = Parameters<Art['render']>[2]['tr'];
export interface Look { calm: boolean; lang: Lang; tr: Translate }
export interface Stage {
  readonly surface: HTMLElement;
  draw(view: GameView, look: Look): void;
  sticker(id: string, size: number): HTMLElement;
}

/** `boxes`: draw plain hit boxes instead of the art. */
export function createStage(frame: HTMLElement, boxes: boolean): Stage {
  const art = createArt(), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { alpha: false })!;
  const size = { w: 0, h: 0, safeTop: 0, safeBottom: 0 };
  frame.prepend(canvas);
  const sharpness = (): number => Math.min(SHARPEST, window.devicePixelRatio || 1);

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
    draw(view, look) {
      if (boxes) drawBoxes(ctx, view, size.w, size.h, look.tr); else art.render(ctx, view, { ...size, ...look });
    },
    sticker(id, edge) {
      const c = document.createElement('canvas'), dpr = sharpness(), pen = c.getContext('2d')!;
      c.width = c.height = Math.round(edge * dpr); c.style.width = c.style.height = `${edge}px`; c.setAttribute('aria-hidden', 'true');
      pen.scale(dpr, dpr); art.sticker(pen, id, edge);
      return c;
    },
  };
}
