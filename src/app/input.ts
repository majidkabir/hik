/** One hic at a time, so one finger at a time: the first one down. If it goes up while another is down, the other takes over. On a desk the space bar is a finger. */
export interface Thumb { down(at: number): void; up(at: number): void; lost?(at: number): void } // lost: the system took the finger away; nobody lifted it
export interface Fingers {
  down(id: number, at: number): void;
  up(id: number, at: number, lost?: boolean): void;
  forget(): void;                   // they went somewhere else; nobody lifted them here
}
export function createFingers(thumb: Thumb): Fingers {
  let list: number[] = [];
  return {
    down(id, at) { if (!list.includes(id)) list.push(id); if (list.length === 1) thumb.down(at); },
    up(id, at, lost) {
      const was = list[0];
      if (!list.includes(id)) return;
      list = list.filter(f => f !== id);
      if (id !== was) return;
      if (lost && thumb.lost) thumb.lost(at); else thumb.up(at);
      if (list.length) thumb.down(at);
    },
    forget() { list = []; },
  };
}

const SPACE_BAR = -1;

export function listen(surface: HTMLElement, fingers: Fingers): void {
  surface.addEventListener('pointerdown', e => { if (e.button === 0) fingers.down(e.pointerId, e.timeStamp); });
  for (const type of ['pointerup', 'pointercancel'] as const) window.addEventListener(type, e => fingers.up(e.pointerId, e.timeStamp, type === 'pointercancel'));
  window.addEventListener('keydown', e => {
    if (e.code !== 'Space' || (e.target instanceof HTMLElement && e.target.closest('button, input'))) return;
    e.preventDefault();
    if (!e.repeat) fingers.down(SPACE_BAR, e.timeStamp);
  });
  window.addEventListener('keyup', e => { if (e.code === 'Space') fingers.up(SPACE_BAR, e.timeStamp); });
  // no scrolling, zooming, selecting or magnifying glass while playing
  surface.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  surface.addEventListener('contextmenu', e => e.preventDefault());
}

/** Where on this page that is, in the page's own pixels: in a low window on a desk the whole frame is shown smaller (stage.ts). */
export function within(page: HTMLElement, x: number, y: number): { x: number; y: number; k: number } {
  const r = page.getBoundingClientRect(), k = page.offsetWidth ? r.width / page.offsetWidth || 1 : 1;
  return { x: (x - r.left) / k, y: (y - r.top) / k, k };
}
