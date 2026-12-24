// What only the app on a phone can do. main.ts loads this file only there.
import { App } from '@capacitor/app';
import { Haptics as Motor, ImpactStyle } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';
import type { Haptics } from './haptics';
import { KEY } from './saves';

const PATIENCE = 1000; // milliseconds
const nothing = (): void => {}; // a phone without a motor, or a full disk, is no reason to stop

export const haptics: Haptics = {
  tick: () => { void Motor.impact({ style: ImpactStyle.Light }).catch(nothing); },
  firm: () => { void Motor.impact({ style: ImpactStyle.Medium }).catch(nothing); },
  thump: () => { void Motor.impact({ style: ImpactStyle.Heavy }).catch(nothing); },
};

/** The system may clear localStorage, so a copy lives where it does not. */
export async function copySave(value: string): Promise<void> {
  await Preferences.set({ key: KEY, value }).catch(nothing);
}
/** Puts the copy back if it is needed. The game does not wait longer than a second for it. */
export async function restoreSave(): Promise<void> {
  await Promise.race([restore().catch(nothing), new Promise(done => { setTimeout(done, PATIENCE); })]);
}
async function restore(): Promise<void> {
  if (localStorage.getItem(KEY)) return;
  const { value } = await Preferences.get({ key: KEY });
  if (value) localStorage.setItem(KEY, value);
}

/** Android keeps running behind other apps, and has a back button. `back` returns false when there is nothing to go back to. */
export function listen(on: { away(): void; back(): boolean }): void {
  void App.addListener('pause', on.away);
  void App.addListener('backButton', () => { if (!on.back()) void App.minimizeApp(); });
}
