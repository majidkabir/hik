/** One finger, anywhere. A second finger is ignored until the first has gone. On a desk the space bar is the finger. */
export interface Thumb { down(at: number): void; up(at: number): void }

/** Hands over a finger that came down somewhere else. */
export interface Finger { take(id: number, at: number): void }

const NO_FINGER = -1, SPACE_BAR = -2;

export function listen(surface: HTMLElement, thumb: Thumb): Finger {
  let finger = NO_FINGER;
  const down = (id: number, at: number): void => { if (finger === NO_FINGER) { finger = id; thumb.down(at); } };
  const up = (id: number, at: number): void => { if (finger === id) { finger = NO_FINGER; thumb.up(at); } };

  surface.addEventListener('pointerdown', e => { if (e.button === 0) down(e.pointerId, e.timeStamp); });
  for (const type of ['pointerup', 'pointercancel'] as const) window.addEventListener(type, e => up(e.pointerId, e.timeStamp));
  window.addEventListener('keydown', e => {
    if (e.code !== 'Space' || (e.target instanceof HTMLElement && e.target.closest('button'))) return;
    e.preventDefault();
    if (!e.repeat) down(SPACE_BAR, e.timeStamp);
  });
  window.addEventListener('keyup', e => { if (e.code === 'Space') up(SPACE_BAR, e.timeStamp); });
  // no scrolling, zooming, selecting or magnifying glass while playing
  surface.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  surface.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('blur', () => up(finger, performance.now()));
  return { take: down };
}
