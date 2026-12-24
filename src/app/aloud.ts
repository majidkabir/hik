// What a screen reader says. Only what is written down somewhere, in the same words, and only when it is new.
import type { GameEvent, GameView } from '../contract';
import type { Translate } from './stage';

/** Seconds into the dark (src/art/home.ts): what he and she have written can be read, and so can the last number. */
const NOTES = 2.4, NUMBER = 10.4, BIN = 1.7;

/** Give it every picture. Returns something when there is something to say. */
export function createAloud(tr: Translate): (events: readonly GameEvent[], view: GameView) => string | undefined {
  let said = '';
  const once = (key: string, words: () => string): string | undefined => { if (said === key) return undefined; said = key; return words(); };
  return (events, view) => {
    const { home, wishes = [], texts } = view;
    if (home) {
      if (home.phase === 'out') return home.t > BIN ? once('bin', () => tr('binOut')) : undefined;
      if (home.phase !== 'dark' && home.phase !== 'hic') return undefined;
      return home.phase === 'hic' || home.t > NUMBER ? once('number', () => tr('score', { n: 0 })) : home.t > NOTES ? once('notes', () => `${tr('sorry')} ${tr('thereYouAre')}`) : undefined;
    }
    said = '';
    if (!events.some(e => e.type === 'fall')) return undefined;
    return [...texts.filter(t => t.style === 'excuse' || t.style === 'score').map(t => tr(t.key, t.vars)), ...wishes.filter(w => !w.done).map(w => tr(`wish.${w.id}`))].join(' ');
  };
}
