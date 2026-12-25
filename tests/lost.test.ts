// The LOST poster: what happened on the walk, which lines are chosen for it, and what is kept.
import { describe, expect, it } from 'vitest';
import type { Lang, Told } from '../src/contract';
import { FRIDGE, hangUp, NAME, readLost, type Lost } from '../src/app/kept';
import { createAlbum, pickShot } from '../src/app/moments';
import { keep, load } from '../src/app/saves';
import { choose, factsOf, fill, linesOf, LOST, numbersOf } from '../src/content/lost';
import { TONIGHT } from '../src/content/tonight';
import { createProgress } from '../src/core/run';
import { createTold } from '../src/core/told';
import { GAG_ORDER, SIZE, STEP } from '../src/core/tuning';
import { emptyStreet, hold, pass, put, until } from './play';

const LANGS: Lang[] = ['en', 'da', 'fa'], KINDS = ['first', 'middle', 'found', 'whole', 'notes'] as const;
const told = (o: Partial<Told> = {}): Told => ({ ...createTold(5), t: 40, far: 120, left: 20, ...o });
const store = (text?: string): Storage => { let v = text ?? null; return { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage; };

describe('the record of the walk', () => {
  it('counts what he did, and how it ended', () => {
    const g = emptyStreet(80); g.run.touched = true;
    hold(g, 1.2); until(g, () => !g.run.body.flying); // the big one
    put(g, 'bin', g.run.body.x + 0.8); until(g, () => !!g.run.fallen);
    expect(g.view().told).toMatchObject({ by: 'bin', kind: 'trip', doors: 0, hats: 0, place: g.run.place, did: { big: 1 } });
    expect(g.view().told!.far).toBe(Math.floor(g.run.body.x)); expect(g.view().told!.did.hic).toBeGreaterThan(0);
  });
  it('is not there while he walks, and begins again with every walk', () => {
    const g = emptyStreet(80); g.run.touched = true; hold(g, 0.3); expect(g.view().told).toBeUndefined();
    until(g, () => !g.run.body.flying); put(g, 'bin', g.run.body.x + 0.8); until(g, () => !!g.run.fallen); const { seed } = g.view().told!;
    g.restart(); expect(g.run.told).toEqual(createTold(g.run.seed)); expect(g.run.told.seed).not.toBe(seed);
  });
  it('knows what she wanted, and that he has it', () => {
    const save = { ...createProgress(), firstDone: true, list: [['lid', 0], ['pate', 0]] as [never, number][] }, g = emptyStreet(80, { save });
    g.run.carry = 'pate'; put(g, 'bin', g.run.body.x + 0.8); until(g, () => !!g.run.fallen);
    expect(g.view().told).toMatchObject({ sent: 'pate', has: 'pate' });
  });
});

describe('the lines', () => {
  it('are enough: 40 of each kind, and 12 that only a rare evening has', () => {
    for (const lang of LANGS) {
      for (const k of ['first', 'middle', 'found'] as const) expect(linesOf(LOST[lang][k]).length, `${lang} ${k}`).toBeGreaterThanOrEqual(40);
      expect(linesOf(LOST[lang].whole).length, lang).toBeGreaterThanOrEqual(12);
      for (const { id } of TONIGHT) expect(linesOf(LOST[lang].whole).some(l => l.needs.includes(`tonight:${id}`)), `${lang} ${id}`).toBe(true);
    }
  });
  it('have two lines in the middle, four on a whole poster, and nothing twice', () => {
    for (const lang of LANGS) for (const k of KINDS) {
      const list = linesOf(LOST[lang][k]); expect(new Set(list.map(l => l.text)).size, `${lang} ${k}`).toBe(list.length);
      for (const l of list) expect(l.text.split(' / ').length, l.text).toBe({ first: 1, middle: 2, found: 1, whole: 4, notes: 1 }[k]);
    }
  });
  it('only ask for things that the record knows, and for numbers that there are', () => {
    const all = told({ did: { bed: 1, big: 1, startle: 1, bikes: 1, cones: 1, ducks: 1, hello: 1, saved: 1, water: 1, boo: 1, slip: 1, belly: 1, waltz: 1, look: 1, duckling: 1, ear: 1, horse: 1, friend: 1, hand: 1, hic: 30 }, doors: 5, cm: 9, hats: 3, chain: 4, woken: 3, record: true, night: 2, word: true, shoes: true, t: 90, far: 400, left: 5, tonight: 'moon' });
    const known = new Set([...factsOf(all, 'fall'), ...factsOf(told({ t: 9, far: 20 }), 'fall')]);
    for (const by of Object.keys(SIZE)) known.add(`by:${by}`); for (const g of GAG_ORDER) known.add(`gag:${g}`); for (const { id } of TONIGHT) known.add(`tonight:${id}`);
    for (const f of ['milk', 'postcard', 'bread', 'pate', 'pencil', 'bulb']) for (const k of ['sent', 'has', 'gave']) known.add(`${k}:${f}`); for (const f of ['has', 'gave', 'empty']) known.add(f); for (const n of [1, 2, 3, 4, 5]) known.add(`place:${n}`);
    for (const p of ['bed', 'hats', 'horse', 'door', 'lids', 'big', 'friend', 'hand', 'ducks', 'moon', 'belly', 'waltz']) known.add(`pic:${p}`);
    const numbers = numbersOf(all);
    for (const lang of LANGS) for (const k of KINDS) for (const l of linesOf(LOST[lang][k])) {
      for (const q of l.needs) expect([...known], `${lang}: [${l.needs.join(' ')}] ${l.text}`).toContain(q.replace(/^[!=]/, ''));
      expect(fill(lang, l.text, numbers), l.text).not.toMatch(/[{}]|undefined/);
    }
  });
  it('never call a friend he or she in English and Danish. Preben is a he, and he knows', () => {
    for (const [lang, words] of [['en', /\b(he|she|him|her|his|hers)\b/i], ['da', /\b(han|hun|ham|hende|hans|hendes)\b/i]] as const) for (const k of KINDS) for (const l of linesOf(LOST[lang][k])) if (!/Preben/.test(l.text)) expect(l.text).not.toMatch(words);
  });
  it('are spelt in Persian as everything else is', () => {
    for (const k of KINDS) for (const l of linesOf(LOST.fa[k])) for (const part of l.text.split(' / ')) {
      const fa = part.replace(/\{\w+\}/g, '۷');
      expect(fa).toMatch(/^[آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئء۰-۹ \u200c.:،؟]+$/);
      expect(fa).not.toMatch(/^[\u200c ]|[\u200c ]$| {2}|[^\u0621-\u06cc]\u200c|\u200c[^\u0621-\u06cc]|[ادذرزژوآ]\u200c| [.:،؟]|[.:،؟][^ ]/);
      expect(fa).not.toMatch(/(^| )(ن?می|بی|ها|های|هام|تر|ترین|خان) /);
    }
  });
});

describe('choosing', () => {
  const walks = Array.from({ length: 300 }, (_, i): Told => told({ seed: i * 991, far: 15 + i * 3, t: 8 + i, by: (Object.keys(SIZE) as Told['by'][]).filter(b => b !== 'kerb')[i % 11]!, doors: i % 5, cm: i % 3 ? undefined : 12, gags: i % 5 ? [GAG_ORDER[i % 12]!] : [], sent: i % 4 ? undefined : 'bread', has: i % 8 ? undefined : 'bread', did: { hic: i, startle: i % 2, water: i % 3 } }));
  it('says only what is true', () => {
    for (const lang of LANGS) for (const t of walks) {
      const facts = factsOf(t, 'fall'), said = choose(lang, t, 'fall'), at = (block: string, text: string) => linesOf(block).find(l => l.text === text)!, L = LOST[lang];
      for (const l of [at(L.first, said[0]), at(L.middle, `${said[1]} / ${said[2]}`), at(L.found, said[3])]) for (const q of l.needs) expect(facts.has(q.replace(/^[!=]/, '')), `${q} for ${l.text}`).toBe(q[0] !== '!');
    }
  });
  it('is the same for the same walk, another one when asked, and never the same twice running', () => {
    for (const lang of LANGS) {
      let last: string[] = [];
      for (const t of walks) { const said = choose(lang, t, 'fall', new Set(last)); expect(choose(lang, t, 'fall', new Set(last))).toEqual(said); for (const line of said) expect(last, line).not.toContain(line); expect(choose(lang, t, 'fall', new Set(said), 1)).not.toEqual(said); last = said; }
    }
  });
  it('a rare evening has its own poster, also when the last one was that evening too', () => {
    for (const lang of LANGS) for (const tonight of ['moon', 'other', 'snow', 'turned', 'swapped', 'none'] as const) {
      const own = linesOf(LOST[lang].whole).filter(l => l.needs.includes(`tonight:${tonight}`)).map(l => l.text.split(' / ')[0]);
      const one = choose(lang, told({ tonight, doors: 1 }), 'fall'), two = choose(lang, told({ tonight, doors: 1, seed: 6 }), 'fall', new Set(one));
      expect(own).toContain(one[0]); expect(own).toContain(two[0]); expect(two[0]).not.toBe(one[0]);
    }
  });
  it('talks about what is in the picture, and not about a bin that nobody can see', () => {
    for (const lang of LANGS) for (const pic of ['big', 'door', 'hats', 'ducks'] as const) for (const t of walks) {
      const said = choose(lang, t, pic), all = [...linesOf(LOST[lang].middle).filter(l => l.text === `${said[1]} / ${said[2]}`), ...linesOf(LOST[lang].found).filter(l => l.text === said[3])];
      for (const l of all) expect(l.needs.filter(q => /^=?(by:|word)/.test(q)), l.text).toEqual([]);
    }
  });
  it('asks for the milk when he was sent out for milk: that line is what it is all about', () => {
    for (const [lang, line] of [['en', 'keep them. Bring the milk.'], ['da', 'behold endelig. Kom med mælken.'], ['fa', 'خودش مال شما. شیر رو بیارین.']] as const) {
      const milk = walks.map(t => ({ ...t, sent: undefined, has: undefined })), often = milk.filter(t => choose(lang, t, 'fall')[3] === line).length; expect(often / milk.length, lang).toBeGreaterThan(0.04);
    }
  });
});

describe('the picture', () => {
  function walk() {
    const g = emptyStreet(80), album = createAlbum(); g.run.touched = true; put(g, 'bin', g.run.body.x + 1.5);
    for (let i = 0; i < 6 / STEP; i++) { g.step(); album.look(g.view()); if (g.run.fallen && g.run.fallen.t > 0.4) break; }
    return { g, album };
  }
  it('is there before anybody can say "again", and he is asleep on it', () => {
    const { g, album } = walk(); expect(g.over).toBe(false); const [end] = album.shots();
    expect(end).toMatchObject({ id: 'fall', view: { hik: { mode: 'asleep', y: 0 } } }); expect(JSON.parse(JSON.stringify(end))).toEqual(end); expect(JSON.stringify(end).length).toBeLessThan(4000);
    expect(pickShot(album.shots(), 3)).toBe(end);
  });
  it('is forgotten with the next walk', () => { const { g, album } = walk(); pass(g, 0.5); g.restart(); album.look(g.view()); expect(album.shots()).toEqual([]); });
  it('comes back from the save, and an ordinary walk makes room before a good one', () => {
    const { g, album } = walk(), lost: Lost = { name: 'Sofie', walks: [] }, [end] = album.shots(), t = g.view().told!;
    hangUp(lost, t, [end!, { ...end!, id: 'horse' }]); for (let i = 0; i < 6; i++) hangUp(lost, { ...t, far: i }, [end!]);
    expect(lost.walks).toHaveLength(FRIDGE); expect(lost.walks[0]!.told.far).toBe(5); expect(lost.walks[FRIDGE - 1]!.shots.map(s => s.id)).toContain('horse');
    const s = store(), save = { ...load(s), lost }; keep(save, s); expect(load(s).lost).toEqual(lost);
  });
});

describe('saves', () => {
  it('of version 1.0 open as before, without a poster', () => {
    const old = { version: 1, best: 212, closest: 11, missed: 4, excuses: ['bin.1'], notes: ['overRoof'], firstDone: true, chain: 4, lids: 31, walks: 9, evenings: {}, sights: [], wishes: ['lid'], list: [['milk', 2]], thought: 1, home: 0, street: {}, settings: { sound: true, music: false, vibration: true } };
    const save = load(store(JSON.stringify(old))); expect(save.lost).toBeUndefined(); expect(save.progress).toMatchObject({ best: 212, closest: 11, lids: 31, wishes: ['lid'] }); expect(save.settings.music).toBe(false);
  });
  it('that somebody has changed do no harm', () => {
    expect(readLost(7)).toEqual({ name: '', walks: [] }); expect(readLost({ name: 'x'.repeat(99), walks: 'no' })).toEqual({ name: 'x'.repeat(NAME), walks: [] });
    expect(readLost({ walks: [{}, null, { told: { by: 'constructor', place: 1 }, shots: [] }, { told: { by: 'bin', place: 9 }, shots: [{}] }] }).walks).toEqual([]);
  });
});
