// The only file that knows how this device shakes. The app version replaces it with Capacitor's.
export interface Haptics { tick(): void; thump(): void }

export const haptics: Haptics = {
  tick: () => buzz(8),
  thump: () => buzz(26),
};
function buzz(ms: number): void {
  if ('vibrate' in navigator && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(ms); // browsers refuse before the first touch
}
