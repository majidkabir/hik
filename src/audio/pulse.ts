// Is the sound card alive? An iPhone may stop it without saying so: it stays 'interrupted' after a call or a notification, it does not answer resume(),
// or it says 'running' while its clock stands still. Then the game walks on in silence. This takes its pulse at every picture. No window in here, so that it can be tested.

/** ms: how often a silent one is woken again; after how long it counts as sick; how long a new one gets before the next. MOST: new ones in a row that did not help. */
export const PULSE = { again: 700, sick: 1500, trust: 5000, most: 4 } as const;
const GAP = 400; // no pictures for so long: the game itself was asleep, and that says nothing about the sound

export interface Card { readonly state: string; readonly currentTime: number; resume(): Promise<void>; suspend(): Promise<void> }
export interface Pulse {
  /** At every picture during which it ought to sound. True: get another card, this one will not come back by itself. */
  look(card: Card, at: number): boolean;
  /** At a touch, the moment a phone lets a page make sound. True: get another card. */
  touch(): boolean;
  /** Nothing is expected of it just now. */
  rest(): void;
  /** Another card has been made. */
  renewed(at: number): void;
}

export function createPulse(): Pulse {
  let last = -Infinity, well = 0, seen = -1, woken = 0, born = -Infinity, news = 0;
  const no = (): void => {};
  const may = (): boolean => last - well > PULSE.sick && last - born > PULSE.trust && news < PULSE.most;
  return {
    look(card, at) {
      if (at - last > GAP) { well = woken = at; seen = -1; }
      last = at;
      const running = card.state === 'running', t = card.currentTime;
      if (running && t !== seen) { if (seen >= 0) news = 0; seen = t; well = at; return false; }
      if (at - well < PULSE.again || at - woken < PULSE.again) return false;
      woken = at;
      if (running) { card.suspend().then(() => card.resume()).catch(no); return may(); } // it says it runs, and its clock stands still
      card.resume().catch(no); return false;                                          // it may be a telephone call: go on asking, and wait for a touch
    },
    touch: () => last > well && may(),
    rest() { last = -Infinity; },
    renewed(at) { born = at; news++; seen = -1; well = woken = last = at; },
  };
}
