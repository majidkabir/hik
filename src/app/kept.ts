// The walks that are worth a poster: the last few of them hang on the fridge. In the save, so nothing in here is trusted when it comes back.
import type { FetchId, GagId, Lang, Told } from '../contract';
import { isTonight } from '../content/tonight';
import { WISHES } from '../content/wishes';
import { GAG_ORDER, SIZE } from '../core/tuning';
import { isMoment, worthOf, type Shot } from './moments';

/** turn: how often somebody has asked for other words. said: the lines as they were chosen, in which language. */
export interface Kept { told: Told; shots: Shot[]; turn: number; said?: { lang: Lang; text: string[] } }
export interface Lost { name: string; walks: Kept[] } // the newest first; the name that was written last

export const NAME = 14, FRIDGE = 4, LEAST = 10; // letters, posters, metres
const PICTURES = 3; // of one walk

/** Makes room by throwing out an ordinary one first. */
export function hangUp(lost: Lost, told: Told, shots: readonly Shot[]): Kept {
  const [end, ...others] = shots, kept: Kept = { told: structuredClone(told), shots: [end!, ...others.sort((a, b) => worthOf(b) - worthOf(a))].slice(0, PICTURES), turn: 0 };
  lost.walks.unshift(kept);
  if (lost.walks.length > FRIDGE) { const dull = lost.walks.map((w, i) => i > 0 && !w.shots.some(s => worthOf(s) >= 5)).lastIndexOf(true); lost.walks.splice(dull > 0 ? dull : FRIDGE, 1); }
  return kept;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export function readLost(raw: unknown): Lost {
  if (!isRecord(raw)) return { name: '', walks: [] };
  return { name: typeof raw.name === 'string' ? raw.name.slice(0, NAME) : '', walks: (Array.isArray(raw.walks) ? raw.walks : []).flatMap(w => readWalk(w) ?? []).slice(0, FRIDGE) };
}
function readWalk(raw: unknown): Kept | undefined {
  if (!isRecord(raw) || !isRecord(raw.told) || !Array.isArray(raw.shots)) return undefined;
  const t = raw.told, number = (v: unknown): number => (isNumber(v) && v > 0 ? v : 0), fetched = (v: unknown): FetchId | undefined => WISHES.find(w => w.fetch && w.fetch.id === v)?.fetch!.id, place = [1, 2, 3, 4, 5].includes(t.place as number);
  const shots = raw.shots.filter(isShot);
  if (!place || typeof t.by !== 'string' || !Object.hasOwn(SIZE, t.by) || !shots.length) return undefined;
  const did = Object.fromEntries(Object.entries(isRecord(t.did) ? t.did : {}).filter(([, n]) => isNumber(n)));
  const told: Told = {
    seed: number(t.seed), t: number(t.t), far: number(t.far), left: number(t.left), place: t.place as Told['place'], night: number(t.night) || 1, tonight: isTonight(t.tonight) ? t.tonight : undefined, by: t.by as Told['by'],
    kind: (['trip', 'bonk', 'woken', 'out'] as const).find(k => k === t.kind) ?? 'trip', word: t.word === true || undefined, slipped: t.slipped === true || undefined, sent: fetched(t.sent), has: fetched(t.has), gave: fetched(t.gave),
    doors: number(t.doors), gags: (Array.isArray(t.gags) ? t.gags : []).filter((g): g is GagId => (GAG_ORDER as unknown[]).includes(g)), cm: number(t.cm) || undefined, hats: number(t.hats), chain: number(t.chain), woken: number(t.woken), shoes: t.shoes === true, record: t.record === true || undefined, did,
  };
  const { said } = raw, lang = isRecord(said) && (['en', 'da', 'fa'] as const).find(l => l === said.lang), text = isRecord(said) && Array.isArray(said.text) ? said.text.filter((x): x is string => typeof x === 'string' && x.length < 90) : [];
  return { told, shots, turn: Math.floor(number(raw.turn)), ...(lang && text.length >= 4 && { said: { lang, text } }) };
}
/** Enough for the drawing to begin. Whatever else is wrong with it, a picture that cannot be drawn is left out (src/app/lost.ts). */
const isShot = (v: unknown): v is Shot => isRecord(v) && isMoment(v.id) && Array.isArray(v.box) && v.box.length === 4 && v.box.every(isNumber) && isRecord(v.view) && isRecord(v.view.hik) && [1, 2, 3, 4, 5].includes(v.view.place as number) && Array.isArray(v.view.obstacles) && Array.isArray(v.view.pickups) && Array.isArray(v.view.texts) && Array.isArray(v.view.marks);
