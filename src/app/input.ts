/** One hic at a time, so one finger at a time: the first one down. If it goes up while another is down, the other takes over. On a desk the space bar is a finger. */
export interface Thumb { down(at: number): void; up(at: number): void }
export interface Fingers {
  down(id: number, at: number): void;
  up(id: number, at: number): void;
  forget(): void;                   // they went somewhere else; nobody lifted them here
}
export function createFingers(thumb: Thumb): Fingers {
  let list: number[] = [];
  return {
    down(id, at) { if (!list.includes(id)) list.push(id); if (list.length === 1) thumb.down(at); },
    up(id, at) {
      const was = list[0];
      if (!list.includes(id)) return;
      list = list.filter(f => f !== id);
      if (id !== was) return;
      thumb.up(at);
      if (list.length) thumb.down(at);
    },
    forget() { list = []; },
  };
}

const SPACE_BAR = -1;

export function listen(surface: HTMLElement, fingers: Fingers): void {
  surface.addEventListener('pointerdown', e => { if (e.button === 0) fingers.down(e.pointerId, e.timeStamp); });
  for (const type of ['pointerup', 'pointercancel'] as const) window.addEventListener(type, e => fingers.up(e.pointerId, e.timeStamp));
  window.addEventListener('keydown', e => {
    if (e.code !== 'Space' || (e.target instanceof HTMLElement && e.target.closest('button'))) return;
    e.preventDefault();
    if (!e.repeat) fingers.down(SPACE_BAR, e.timeStamp);
  });
  window.addEventListener('keyup', e => { if (e.code === 'Space') fingers.up(SPACE_BAR, e.timeStamp); });
  // no scrolling, zooming, selecting or magnifying glass while playing
  surface.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  surface.addEventListener('contextmenu', e => e.preventDefault());
}
