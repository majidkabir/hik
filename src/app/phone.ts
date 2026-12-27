// What only the app on a phone can do. main.ts loads this file only there.
import { InAppReview } from '@capacitor-community/in-app-review';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Haptics as Motor, ImpactStyle } from '@capacitor/haptics';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { Share } from '@capacitor/share';
import type { Haptics } from './haptics';
import type { Sent } from './share';
import { isSave, KEY } from './saves';

const PATIENCE = 1000; // milliseconds
const nothing = (): void => {}; // a phone without a motor, or a full disk, is no reason to stop

export const haptics: Haptics = {
  tick: () => { void Motor.impact({ style: ImpactStyle.Light }).catch(nothing); },
  firm: () => { void Motor.impact({ style: ImpactStyle.Medium }).catch(nothing); },
  thump: () => { void Motor.impact({ style: ImpactStyle.Heavy }).catch(nothing); },
  touch: () => { if (Capacitor.getPlatform() === 'ios') void Motor.impact({ style: ImpactStyle.Light }).catch(nothing); }, // an iPhone can tick finely; an Android motor cannot
};

let looked = false; // has the old copy been read? Before that a new one must not take its place

/** The system may clear localStorage, so a copy lives where it does not. */
export async function copySave(value: string): Promise<void> {
  if (!looked) return;
  await Preferences.set({ key: KEY, value }).catch(nothing);
}
/** Puts the copy back if it is needed. The game does not wait longer than a second for it; `late` is told when it comes after that. */
export async function restoreSave(late: () => void): Promise<void> {
  let waiting = true;
  const found = restore().catch(() => false).then(yes => { looked = true; if (yes && !waiting) late(); });
  await Promise.race([found, new Promise(done => { setTimeout(done, PATIENCE); })]);
  waiting = false;
}
async function restore(): Promise<boolean> {
  if (isSave(localStorage.getItem(KEY))) return false;
  const { value } = await Preferences.get({ key: KEY });
  if (value) localStorage.setItem(KEY, value);
  return !!value;
}

/** Android keeps running behind other apps, and has a back button. `back` returns false when there is nothing to go back to. */
export function listen(on: { away(): void; here(): void; back(): boolean }): void {
  void App.addListener('pause', on.away);
  void App.addListener('resume', on.here); // an iPhone may deliver both only when the page is already back, and then 'pause' was the last word
  void App.addListener('backButton', () => { if (!on.back()) void App.minimizeApp(); });
}

/** Apple's own question for stars. Not on Android: there the game does not come from a shop. */
export const askForStars = (): void => { if (Capacitor.getPlatform() === 'ios') void InAppReview.requestReview().catch(nothing); };

/** The phone's own share sheet. It wants a file, so the picture is put where the system throws things away by itself; the next one takes its place. Closing the sheet is an answer too, and no error. */
export async function send(png: string, text: string, name = 'lost'): Promise<Sent> {
  const files = await Filesystem.writeFile({ path: `poster/${name}.png`, data: png, directory: Directory.Cache, recursive: true }).then(({ uri }) => [uri], () => []); // a full disk: then the words go alone
  return Share.share({ text, files, dialogTitle: text }).then((): Sent => 'sent', (): Sent => 'closed');
}
