// What happened on this walk. The poster (src/content/lost.ts) can only say what is written down here.
// A new thing that he can do: give it a name in `Deed` (contract.ts) and a line in note(). The words for it are lines in src/content/lost.*.ts that ask for that name.
import type { Deed, GameEvent, Told } from '../contract';
import type { Run } from './run';
import { wishOf } from '../content/wishes';

export const createTold = (seed: number): Told => ({ seed, t: 0, far: 0, left: 0, place: 1, night: 1, by: 'bin', kind: 'trip', doors: 0, gags: [], hats: 0, chain: 0, woken: 0, shoes: false, did: {} });

export function note(run: Run, e: GameEvent): void {
  const { told, body } = run, did = (what: Deed): void => { told.did[what] = (told.did[what] ?? 0) + 1; };
  told.hats = Math.max(told.hats, run.hats);
  switch (e.type) {
    case 'hic': if (e.how === 'cone') break; did('hic'); if (e.how === 'slip') did('slip'); if (e.big && e.how === 'let') did('big'); break;
    case 'bounce': did(e.id === 'hammock' ? 'bed' : 'lid'); told.chain = Math.max(told.chain, e.n); break;
    case 'startle': case 'hatLost': case 'stumble': case 'ducks': case 'near': did(e.type); break;
    case 'bikeFall': if (e.i === 0) did('bikes'); break;
    case 'coneCaught': did('cones'); break;
    case 'catOff': did('cat'); break;
    case 'thing': if (e.id === 'mattress' && e.what !== 'up') did('mattress'); if (e.what === 'header' || e.what === 'slide') did(e.what); if (e.id === 'yawn' && e.what === 'caught') did('yawn'); if (e.what === 'wade' || e.what === 'face') did(e.what); break;
    case 'bark': did('bark'); break;
    case 'squeak': if (e.on) did('squeak'); break;
    case 'pigeons': if (e.hat) did('pigeons'); break;
    case 'hatBack': if (e.caught) did('hatBack'); break;
    case 'skate': if (e.on) did('skate'); break;
    case 'strike': did('strike'); break;
    case 'joggerHi': did('hello'); break;
    case 'sandwichUsed': did('saved'); break;
    case 'pickup': case 'rare': case 'nearly': did(e.id); break;
    case 'gag': if (e.phase === 'turn' && run.touched) { told.doors++; told.gags.push(e.id); } break;
    case 'measure': if (run.touched) told.cm = Math.min(told.cm ?? Infinity, e.cm); break;
    case 'fall': {
      const x = Math.max(0, body.x), { place, night } = run.street.spot(x);
      Object.assign(told, { t: run.t, far: Math.floor(x), left: Math.max(1, Math.ceil(run.street.at(x).door - x)), place, night, tonight: run.tonight, by: e.by, kind: e.kind, word: run.live.some(q => q.id === e.by && q.word && Math.abs(q.x + q.w / 2 - x) < q.w) || undefined, sent: run.errand.list.map(id => wishOf(id)?.fetch?.id).find(id => id), has: run.carry, woken: run.woken, shoes: run.shoes, record: (run.bestWas > 0 && run.passedBest) || undefined });
    }
  }
  if (run.took) told.gave = run.took.id;
}
