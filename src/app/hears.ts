// Does the phone let the game make a sound? The sound (src/audio) asks the system for an AudioContext at the first touch and plays on in silence
// when it is refused. This watches that request, and nothing else, so that the settings can say what is true. No window in here, so that it can be tested.

const GRACE = 1500; // milliseconds a new one may take to start before it counts as refused

interface Sounding { state: string; addEventListener(type: 'statechange', then: () => void): void }
type Maker = new (...args: never[]) => Sounding;
export interface Hearing {
  /** True when there will be no sound whatever the switch says: there is nothing to make it with, the making failed, it never started, or the system has closed it. */
  silent(): boolean;
}

export function watchSound(global: { AudioContext?: unknown; webkitAudioContext?: unknown }, changed: () => void, now: () => number = Date.now, later: (then: () => void, ms: number) => unknown = setTimeout): Hearing {
  const Real = (global.AudioContext ?? global.webkitAudioContext) as Maker | undefined;
  if (!Real) return { silent: () => true };
  let made: Sounding | undefined, ran = false, failed = false, born = 0;
  const watched = new Proxy(Real, {
    construct(target, args) {
      try { made = Reflect.construct(target, args) as Sounding; } catch (e) { failed = true; made = undefined; changed(); throw e; }
      const it = made, look = (): void => { if (it !== made) return; if (it.state === 'running') ran = true; changed(); };
      failed = false; ran = it.state === 'running'; born = now(); it.addEventListener('statechange', look); later(look, GRACE + 50);
      return it as object;
    },
  });
  try { global.AudioContext = watched; } catch { return { silent: () => false }; } // a browser that will not let it be watched: the switch says what was chosen
  // once it has run, a pause of our own or a telephone call is not a refusal
  return { silent: () => (made ? made.state === 'closed' || (!ran && now() - born > GRACE) : failed) };
}
