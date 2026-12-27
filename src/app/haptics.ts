/** touch: the finger has gone down. 28 times a minute, so only a motor that can make a fine, short tick may answer; all others stay still. */
export interface Haptics { tick(): void; firm(): void; thump(): void; touch(): void }

/** How a browser shakes. The app has its own, in phone.ts. */
export const browserHaptics: Haptics = {
  tick: () => buzz(8),
  firm: () => buzz(15),
  thump: () => buzz(26),
  touch: () => {}, // what vibrates in a browser is an Android phone, and its motor is coarse: a buzz at every press would be a nuisance
};
function buzz(ms: number): void {
  if ('vibrate' in navigator && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(ms); // browsers refuse before the first touch
}
