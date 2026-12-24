// What the LOST poster says. The lines are in lost.en.ts, lost.da.ts and lost.fa.ts, each language for itself; this file knows which of them are true, and which go together.
//
//   [milk !has #bed] Sent out for milk.
//
// In brackets is what must be true: names from factsOf(), `!` for what must not be. `=x`: another line on this poster has already talked about x, so this one may answer it.
// `#x`: two lines with the same tag never meet; neither do two with the same number in them. A middle has two lines, a whole poster four, with ` / ` between them.
import type { FallKind, GagId, Lang, ObstacleId, PlaceId, RareId, Told, TonightId } from '../contract';
import type { MomentId } from '../app/moments';
import { createRandom, type Random } from '../core/random';
import { EN } from './lost.en';
import { DA } from './lost.da';
import { FA } from './lost.fa';
import { persianDigits } from './strings';

/** title: the word at the top. If: before the red line. strip: to tear off. notes: what somebody else has scribbled on it. */
export interface Lines { title: string; if: string; strip: string; share: string; first: string; middle: string; found: string; whole: string; notes: string }
export const LOST: Record<Lang, Lines> = { en: EN, da: DA, fa: FA };

type Fact = `by:${ObstacleId}` | `kind:${FallKind}` | `tonight:${TonightId}` | `place:${PlaceId}` | `gag:${GagId}` | `pic:${MomentId}` | `sent:${string}` | `has:${string}` | `gave:${string}` | RareId
  | 'word' | 'slipped' | 'has' | 'gave' | 'empty' | 'door' | 'doors2' | 'doors3' | 'near' | 'soon' | 'long' | 'short' | 'far' | 'left' | 'night2' | 'hats' | 'hats3' | 'chain3' | 'bed' | 'big' | 'startle' | 'bikes' | 'cones' | 'ducks' | 'hello' | 'saved' | 'water' | 'boo' | 'hic20' | 'woken' | 'shoes' | 'record' | 'slip' | 'evening';
export type Facts = ReadonlySet<string>;

/** Everything that can be said about this walk. `pic`: what is in the picture. */
export function factsOf(t: Told, pic: MomentId): Facts {
  const { did } = t, sent = t.sent ?? 'milk', yes: (Fact | false | undefined)[] = [
    `by:${t.by}`, `kind:${t.kind}`, `place:${t.place}`, `pic:${pic}`, `sent:${sent}`, t.tonight && `tonight:${t.tonight}`, !!t.tonight && 'evening',
    t.word && 'word', t.slipped && 'slipped', t.has ? 'has' : !t.gave && 'empty', t.has && `has:${t.has}`, t.gave && 'gave', t.gave && `gave:${t.gave}`,
    t.doors > 0 && 'door', t.doors > 1 && 'doors2', t.doors > 2 && 'doors3', (t.cm ?? 999) <= 40 && 'near', ...t.gags.map((g): Fact => `gag:${g}`),
    t.t < 20 && 'soon', t.t > 60 && 'long', t.far < 60 && 'short', t.far >= 250 && 'far', t.left <= 15 && 'left', t.night > 1 && 'night2',
    t.hats > 0 && 'hats', t.hats > 2 && 'hats3', t.chain > 2 && 'chain3', (did.hic ?? 0) >= 20 && 'hic20', t.woken > 1 && 'woken', t.shoes && 'shoes', t.record && 'record',
    ...(['bed', 'big', 'startle', 'bikes', 'cones', 'ducks', 'hello', 'saved', 'water', 'boo', 'slip', 'late', 'gust', 'lampWalk', 'horse', 'friend', 'hand'] as const).filter(d => did[d]),
  ];
  return new Set(yes.filter(f => !!f));
}
/** The numbers that a line can ask for. */
export const numbersOf = (t: Told, cm = 25): Record<string, number> => ({ n: t.far, t: Math.round(t.t), cm: t.cm ?? 100, left: t.left, doors: t.doors, hats: t.hats + 1, lids: t.chain, hic: t.did.hic ?? 0, woken: t.woken, now: cm });

export interface Line { text: string; needs: string[]; tags: string[] }
const read = new Map<string, Line[]>();
export function linesOf(block: string): Line[] {
  let list = read.get(block); if (list) return list;
  list = block.trim().split('\n').map(row => {
    const [, inside = '', text = ''] = /^\s*\[(.*?)\] (.+?)\s*$/.exec(row) ?? [], words = inside.split(' ').filter(w => w);
    return { text, needs: words.filter(w => w[0] !== '#'), tags: [...words.filter(w => w[0] === '#'), ...(text.match(/\{\w+\}/g) ?? []), `#${text.split(' ', 2).join(' ')}`] }; // nor two that begin alike
  });
  read.set(block, list); return list;
}
const fits = (l: Line, facts: Facts, told: Facts): boolean => l.needs.every(q => (q[0] === '!' ? !facts.has(q.slice(1)) : q[0] === '=' ? told.has(q.slice(1)) : facts.has(q)));
/** What only this walk could say comes before what is always true; the picture and an answer to another line come before everything. */
const weight = (l: Line): number => l.needs.reduce((w, q) => w * (q[0] === '=' ? 14 : q.startsWith('pic:') ? 12 : q.startsWith('by:') ? 6 : q[0] === '!' ? 1 : WEAK.has(q) ? 1.3 : 3.2), 1);
/** True so often that it is nothing special. */
const WEAK = new Set(['empty', 'sent:milk', 'door', 'doors2', 'evening', 'hello', 'bikes', 'ducks', 'cones', 'startle', 'hats', 'long', 'hic20', 'near', 'big', 'record']);

function pick(r: Random, block: string, facts: Facts, told: Set<string>, tags: Set<string>, old: ReadonlySet<string>): Line {
  return pickFrom(r, linesOf(block).filter(l => fits(l, facts, told) && !l.tags.some(t => tags.has(t))), tags, told, old);
}
function pickFrom(r: Random, all: readonly Line[], tags: Set<string>, told: Set<string>, old: ReadonlySet<string>): Line {
  const fresh = all.filter(l => !old.has(l.text.split(' / ')[0]!)), list = fresh.length ? fresh : all;
  let left = r() * list.reduce((sum, l) => sum + weight(l), 0);
  const l = list.find(q => (left -= weight(q)) < 0) ?? list[list.length - 1]!;
  for (const t of l.tags) tags.add(t); for (const q of l.needs) if (q[0] !== '!') told.add(q.replace('=', ''));
  return l;
}
/** The lines of a poster as they are in the tables, so that they can be kept: three, the red one, and the scribble if there is one. `old`: said lately, and not said again if there is anything else. */
export type Said = [first: string, second: string, third: string, found: string, ...note: string[]];
export function choose(lang: Lang, t: Told, pic: MomentId, old: ReadonlySet<string> = new Set(), turn = 0): Said {
  const r = createRandom(t.seed * 31 + t.far + turn * 7919), L = LOST[lang], facts = factsOf(t, pic), told = new Set<string>(), tags = new Set<string>();
  const all = linesOf(L.whole).filter(l => fits(l, facts, told)), seen = all.filter(l => l.needs.includes(pic)), whole = seen.length ? seen : all, rare = whole.some(l => l.needs.some(q => RARE.has(q))), fresh = whole.some(l => !old.has(l.text.split(' / ')[0]!));
  if (whole.length && (rare ? turn % 3 !== 2 : r() < 0.6 && turn % 2 === 0 && fresh)) return pickFrom(r, whole, tags, told, old).text.split(' / ') as Said;
  const middle = pick(r, L.middle, facts, told, tags, old), visible = new Set([...facts].filter(f => told.has(f) || pic === 'fall' || !/^(by:|word|slipped)/.test(f))); // what is neither said nor to be seen cannot be joked about
  const first = pick(r, L.first, visible, told, tags, old), found = pick(r, L.found, visible, told, tags, old), note = r() < 0.5 ? [pick(r, L.notes, visible, told, tags, old).text] : [];
  return [first.text, ...middle.text.split(' / ') as [string, string], found.text, ...note];
}
/** Evenings and things that hardly ever come: then the poster is about that, and about nothing else. */
const RARE = new Set(['tonight:other', 'tonight:snow', 'tonight:turned', 'tonight:moon', 'tonight:swapped', 'tonight:none', 'horse', 'friend', 'hand']);

export function fill(lang: Lang, text: string, numbers: Record<string, number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => { const v = numbers[name]; return v === undefined ? whole : lang === 'fa' ? persianDigits(String(v)) : String(v); });
}
