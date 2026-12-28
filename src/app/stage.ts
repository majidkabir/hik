// The only file that knows how a frame gets onto the screen. Give it a GameView; it owns the canvas, its size and its sharpness.
import { MOST } from './steady';
import type { Art, GameView, Lang } from '../contract';
import { createArt } from '../art/index';
import { PAVEMENT } from '../art/sheet';
import { posterSpot } from '../art/small';
import { boastSpot, crewOnButton, plane, type Spot } from '../art/boast';
import { drawBoxes } from './boxes';
import { createQuality, SHARP, SHARP_KEY, sharpAtStart } from './quality';
import { createSamples } from './samples';

const WIDEST = 0.76, FRAME = 9 / 16; // a tablet held upright fills the screen; anything wider gets a portrait frame
const WRONG = 'hik-wrong'; // the last picture that went wrong, in the browser's own words
const LEAST = 730; // a window on a desk may be lower than any phone. The frame is then laid out as high as a phone and shown smaller, so that no page loses its edges
const kept = (): string | null => { try { return localStorage.getItem(SHARP_KEY); } catch { return null; } };
const keep = (level: number): void => { try { localStorage.setItem(SHARP_KEY, String(level)); } catch { /* full, or private browsing: it is learnt again */ } };

export type Translate = Parameters<Art['render']>[2]['tr'];
export interface Look { calm: boolean; lang: Lang; tr: Translate }
export interface Page { w: number; h: number; safeTop: number; safeBottom: number; ground: number; dpr: number }
export interface Stage {
  readonly page: Page;
  readonly surface: HTMLElement;
  /** Is it time for another picture? `rest`: nothing much is moving, half as many will do. */
  due(now: number, rest: boolean): boolean;
  /** over: something that belongs on top of this picture. */
  draw(view: GameView, look: Look, over?: (ctx: CanvasRenderingContext2D, page: Page) => void): void;
  /** Between two walks: the only moment when redrawing everything at another sharpness is not seen. */
  between(): void;
  /** At a door, where nothing is in the way: a phone that cannot keep up does not have to wait for a fall to draw less sharply. */
  door(): void;
  sticker(id: string, size: number): HTMLElement;
  /** Where the small LOST poster hangs, once it does. */
  poster(view: GameView): ReturnType<typeof posterSpot>;
  /** And where the button goes that sends the record. */
  boast(view: GameView, n: number, fresh: boolean): ReturnType<typeof boastSpot>;
  crew(at: Spot, lang: Lang): HTMLElement;
  plane(size: number): HTMLElement;
}

/** `boxes`: draw plain hit boxes instead of the art. `fps`: show how long frames take. */
export function createStage(frame: HTMLElement, { boxes, fps }: { boxes: boolean; fps: boolean }): Stage {
  const art = createArt(), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { alpha: false })!;
  const size = { w: 0, h: 0, safeTop: 0, safeBottom: 0 }, quality = createQuality(sharpAtStart(kept(), navigator.hardwareConcurrency)), show = fps ? readout(frame) : undefined;
  frame.prepend(canvas);
  const sharpness = (): number => Math.min(quality.sharpness, window.devicePixelRatio || 1);

  function fit(): void {
    const { innerWidth: W, innerHeight } = window, wide = W / innerHeight > WIDEST, H = wide ? Math.max(LEAST, innerHeight) : innerHeight, shrink = innerHeight / H, safe = getComputedStyle(frame);
    size.w = wide ? Math.round(H * FRAME) : W; size.h = H; const dpr = Math.min(sharpness() * shrink, Math.sqrt(MOST / (size.w * H)));
    frame.style.transformOrigin = 'top'; frame.style.transform = shrink < 1 ? `scale(${shrink})` : '';
    size.safeTop = parseFloat(safe.paddingTop) || 0; size.safeBottom = parseFloat(safe.paddingBottom) || 0;
    frame.style.width = `${size.w}px`; frame.style.height = `${H}px`;
    canvas.width = Math.round(size.w * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(canvas.width / size.w, 0, 0, canvas.height / H, 0, 0);
    art.resize(size.w, H, dpr);
  }
  /** One picture went wrong halfway. Its brush, its place and its scissors may not stay for the next one, or everything after it is half transparent and he is gone. */
  let mended = -Infinity;
  function mend(e: unknown, at: number): void {
    for (let i = 0; i < 64; i++) ctx.restore();
    if (at - mended < 2000) return; // the stored pictures are made again at most that often
    mended = at; console.error(e); try { localStorage.setItem(WRONG, `${e instanceof Error ? e.stack ?? e.message : String(e)}`.slice(0, 600)); } catch { /* private */ } fit(); // stays on this machine; ?fps=1 shows it
  }
  window.addEventListener('resize', fit);
  // An iPhone tells about the island at the top a moment after the first picture, and without a resize.
  new ResizeObserver(() => {
    const safe = getComputedStyle(frame);
    if ((parseFloat(safe.paddingTop) || 0) !== size.safeTop || (parseFloat(safe.paddingBottom) || 0) !== size.safeBottom) fit();
  }).observe(frame);
  canvas.addEventListener('contextrestored', fit); // the system may throw pictures away behind other apps
  fit();

  return {
    surface: canvas,
    poster: view => posterSpot(view, size, Math.round(size.h * PAVEMENT)),
    boast: (view, n, fresh) => boastSpot(view, size, Math.round(size.h * PAVEMENT), n, fresh),
    crew: (at, lang) => crewOnButton(at, lang, Math.min(SHARP[0], window.devicePixelRatio || 1)),
    plane: edge => plane(edge, Math.min(SHARP[0], window.devicePixelRatio || 1)),
    due(now, rest) {
      const yes = quality.tick(now, rest);
      if (yes) show?.frame(now, sharpness());
      return yes;
    },
    get page() { return { ...size, ground: Math.round(size.h * PAVEMENT), dpr: canvas.width / size.w }; },
    draw(view, look, over) {
      const from = performance.now();
      ctx.setTransform(canvas.width / size.w, 0, 0, canvas.height / size.h, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; // whatever became of the picture before
      try {
        if (boxes) drawBoxes(ctx, view, size.w, size.h, look.tr); else art.render(ctx, view, { ...size, ...look });
        over?.(ctx, this.page);
      } catch (e) { mend(e, from); }
      const ms = performance.now() - from;
      quality.worked(ms); show?.work(ms);
    },
    between() {
      if (quality.judge()) { fit(); keep(quality.level); }
    },
    door() {
      if (quality.judge(true)) { fit(); keep(quality.level); }
    },
    sticker(id, edge) {
      const c = document.createElement('canvas'), dpr = Math.min(SHARP[0], window.devicePixelRatio || 1), pen = c.getContext('2d')!;
      c.width = c.height = Math.round(edge * dpr); c.style.width = c.style.height = `${edge}px`; c.setAttribute('aria-hidden', 'true');
      pen.scale(dpr, dpr); art.sticker(pen, id, edge);
      return c;
    },
  };
}

/** ?fps=1: time between pictures and time spent on one, each as median / 95th percentile / worst, for the test on a real phone. */
function readout(frame: HTMLElement): { frame(now: number, sharpness: number): void; work(ms: number): void } {
  const out = document.createElement('output'), gaps = createSamples(3600), work = createSamples(3600);
  let last = 0, shown = 0, wrong = ''; try { wrong = localStorage.getItem(WRONG) ?? ''; } catch { /* private */ }
  out.style.cssText = 'position:absolute;left:8px;top:60px;z-index:9;padding:2px 6px;background:#fff;color:#000;font:12px/1.3 monospace;white-space:pre;pointer-events:none';
  frame.append(out);
  const line = (s: typeof gaps): string => { const { median, slow, worst } = s.read(); return [median, slow, worst].map(n => n.toFixed(1)).join(' / '); };
  return {
    work: ms => work.add(ms),
    frame(now, sharpness) {
      if (last && now - last < 400) gaps.add(now - last);
      last = now;
      if (now - shown < 500) return;
      shown = now; out.value = `gap  ${line(gaps)}\nwork ${line(work)}  ×${sharpness}${MOST < Infinity ? '  without the card' : ''}${wrong ? `\n${wrong}` : ''}`;
    },
  };
}
