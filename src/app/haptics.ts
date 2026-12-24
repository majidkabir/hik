export interface Haptics { tick(): void; firm(): void; thump(): void }

/** How a browser shakes. The app has its own, in phone.ts. */
export const browserHaptics: Haptics = {
  tick: () => buzz(8),
  firm: () => buzz(15),
  thump: () => buzz(26),
};
function buzz(ms: number): void {
  if ('vibrate' in navigator && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(ms); // browsers refuse before the first touch
}
