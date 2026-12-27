// Band C of the further things, from 1760 m (39 to 45): the rule of each. What all of them share (who meets what, and where; the proof of every street; the save) is in tests/further.test.ts, which goes through FRESH.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/contract';
import { translate } from '../src/content/strings';
import { createProgress } from '../src/core/run';
import { BODY, DUCKLING, FRESH } from '../src/core/tuning';
import { emptyStreet, hold, pass, put, until } from './play';

type Game = ReturnType<typeof emptyStreet>;
const excuse = (g: Game): string[] => g.view().texts.map(t => t.key).filter(k => k.startsWith('fall.')), keys = (g: Game): string[] => g.view().texts.map(t => t.key);
const did = (events: GameEvent[], id: string, what: string): boolean => events.some(e => e.type === 'thing' && e.id === id && e.what === what);
const worded = (id: string): void => { for (const lang of ['en', 'da', 'fa'] as const) for (const key of [`name.${id}`, `note.${id}`, `fall.${id}.1`, `fall.${id}.2`, `fall.${id}.3`]) expect(translate(lang, key as Parameters<typeof translate>[1]).length).toBeGreaterThan(3); };

describe('the lost duckling', () => {
  const scene = (ahead = 2, dist = 1790) => { const save = createProgress(), g = emptyStreet(dist, { save }), b = g.run.body, q = put(g, 'duckling', b.x + BODY.half + ahead); b.clock = -99; g.run.touched = true; return { g, q, b, save }; };
  it('stands from 1760 m; he comes to it and it is on his hat, and nothing of it stops him', () => {
    expect(FRESH.duckling).toMatchObject({ from: 1760, first: 'duckling' });
    const { g, b, q, save } = scene(), events = until(g, () => !!g.run.duckling, 2); expect(did(events, 'duckling', 'up')).toBe(true); expect(b.x + BODY.half).toBeCloseTo(q.x, 1); expect(save.met).toContain('duckling');
    pass(g, 0.1); expect(g.view().hik.duckling).toBeGreaterThan(0); expect(g.view().obstacles[0]!.gone).toBe(true); pass(g, DUCKLING.says); expect(keys(g)).toContain('note.duckling'); expect(g.run.fallen).toBeUndefined();
  });
  it('is left where it is by whoever hops over it, and comes along with whoever comes down on it', () => {
    const over = scene(1.2); hold(over.g, 0.12); pass(over.g, 0.9); expect(over.b.x).toBeGreaterThan(over.q.x + 1); expect(over.g.run.duckling).toBeUndefined();
    const on = scene(2.55); hold(on.g, 0.1); pass(on.g, 0.7); expect(on.g.run.duckling).toBeDefined(); expect(on.g.run.fallen).toBeUndefined();
  });
  it('has its mother back 80 m on, beside the way and clear of everything else', () => {
    const { g, b } = scene(); until(g, () => !!g.run.duckling, 2); const from = b.x; const events = until(g, () => !g.run.duckling, 30);
    expect(did(events, 'duckling', 'home')).toBe(true); expect(b.x - from).toBeGreaterThan(DUCKLING.metres - 2); expect(b.x - from).toBeLessThan(DUCKLING.metres + 25); // a door may come first
    pass(g, DUCKLING.home + 0.02); expect(g.view().obstacles.find(o => o.home !== undefined)!.home).toBe(1); expect(g.view().hik.duckling).toBeUndefined();
  });
  it('the ducks step aside for it, lamp posts bend sooner, and the pigeons leave that hat alone', () => {
    const { g, b } = scene(0.5); until(g, () => !!g.run.duckling, 2); const ducks = put(g, 'ducks', b.x + 6), lamp = put(g, 'lamp', b.x + 16), birds = put(g, 'pigeons', b.x + 11);
    until(g, () => b.x > ducks.x + 1, 3); expect(ducks.away).toBe(true); expect(g.run.fallen).toBeUndefined(); expect(until(g, () => birds.off !== undefined, 3)).toContainEqual({ type: 'pigeons', hat: false }); expect(g.run.hat).toBeUndefined();
    until(g, () => lamp.x - b.x - BODY.half < 5, 3); expect(lamp.act).toBeGreaterThan(0); expect(lamp.lo).toBe(0.7); // and hangs no lower than ever
  });
  it('stays on when he sits down, and it was steering; it has words in three languages', () => {
    const { g, b } = scene(0.5); until(g, () => !!g.run.duckling, 2); pass(g, 4); g.run.street.at(b.x).zones.length = 0; put(g, 'crossout', b.x + 3); until(g, () => !!g.run.fallen, 3);
    expect(excuse(g)).toEqual([expect.stringMatching(/^fall\.duckling\.[123]$/)]); expect(g.view().hik.duckling).toBeGreaterThan(4); worded('duckling');
  });
});
