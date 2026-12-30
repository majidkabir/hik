// What is kept between visits. If the phone will not keep it, the game still runs.
import type { GagId, Lang, NearlyId, ObstacleId, PhotoId, SightId, WishId } from '../contract';
import { createProgress, MEETS, type Progress } from '../core/run';
import { CEMENT, EVENING, GAG_ORDER, PHOTOS, SIGHTS, SIZE } from '../core/tuning';
import { NEARLY_IDS } from '../core/nearly';
import { isTonight } from '../content/tonight';
import type { Deck } from '../core/evening';
import { SIGHT_IDS } from '../core/sights';
import { isTextKey } from '../content/strings';
import { isWish } from '../content/wishes';
import { isLang } from './language';
import type { Memory } from '../core/memory';
import { refill, type List } from '../core/wishes';
import { readLost, type Lost } from './kept';
import { isBeat } from './beat';

export const KEY = 'hik';
const VERSION = 1;

export interface Settings { sound: boolean; music: boolean; vibration: boolean; calm?: boolean; language?: Lang } // not set: as the phone has it
export interface Save { progress: Progress; settings: Settings; lost?: Lost; beat?: number; asked?: number; street?: OnStreet } // lost: once there has been a poster. beat: what somebody else got, until it has been passed

/** Tonight's street (src/app/tonight.ts). here: that is where he was walking last. left: the night in which he went back to his own street. off: he does not want to see it. opened: he has been through its gate, so the phone may ask how many are out. lain: he has been on the board. nights: his best of the last seven, by the number of the night. */
export interface OnStreet { off?: boolean; opened?: boolean; here?: boolean; left?: number; lain?: boolean; nights: [night: number, metres: number][] }

const fresh = (): Save => ({ progress: createProgress(), settings: { sound: true, music: true, vibration: true } });

export function load(store: Storage | undefined = storage()): Save {
  try { return read(JSON.parse(store?.getItem(KEY) ?? 'null')); } catch { return fresh(); }
}
/** Is this one of ours, and whole? */
export function isSave(text: string | null): boolean {
  try { const raw: unknown = JSON.parse(text ?? 'null'); return isRecord(raw) && raw.version === VERSION; } catch { return false; }
}
/** Returns what it wrote, or would have written, so that a copy can be kept elsewhere. */
export function keep({ progress: p, settings, lost, beat, asked, street }: Save, store: Storage | undefined = storage()): string {
  const text = JSON.stringify({
    version: VERSION, asked, tonight: street, best: p.best, last: p.last, closest: p.closest, missed: p.missed, excuses: p.excuses, notes: p.notes, firstDone: p.firstDone, chain: p.chain, lids: p.lids, walks: p.walks, evenings: p.deck, sights: p.seen, wishes: p.wishes, list: p.list, thought: p.thought, home: p.home, street: p.memory, settings, lost, nearly: p.nearly, met: p.met, photos: p.photos, beat,
  });
  try { store?.setItem(KEY, text); } catch { /* full, or private browsing */ }
  return text;
}
function storage(): Storage | undefined {
  try { return globalThis.localStorage; } catch { return undefined; }
}

/** Trusts nothing: a save that somebody or something has changed must not break the game. */
function read(raw: unknown): Save {
  const save = fresh();
  if (!isRecord(raw) || raw.version !== VERSION) return save;
  const count = (v: unknown): number => (typeof v === 'number' && v > 0 && v <= Number.MAX_SAFE_INTEGER ? Math.floor(v) : 0); // 1e308 is a number too, but nobody has counted that far: beyond what can be counted one by one, it is not believed
  const names = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : []);
  const deck = (d: Record<string, unknown>): Deck => ({ left: names(d.left).filter(isTonight), recent: names(d.recent).filter(isTonight).slice(-EVENING.apart), onceAt: count(d.onceAt), onces: count(d.onces) });
  const list = (v: unknown): List => (Array.isArray(v) ? v.filter((q, i): q is [unknown, unknown] => Array.isArray(q) && isWish(q[0]) && v.findIndex(o => Array.isArray(o) && o[0] === q[0]) === i).map(([id, n]): List[number] => [id as WishId, count(n)]) : []);
  const memory = (m: Record<string, unknown>): Memory => {
    const running = (f: unknown): Memory['falls'] => (isRecord(f) && typeof f.by === 'string' && Object.hasOwn(SIZE, f.by) && count(f.n) ? { by: f.by as ObstacleId, n: count(f.n) } : undefined);
    const falls = running(m.falls), stuck = running(m.stuck); // stuck: from 1.3 on. A save from before has none, and the thumb waits for two more
    const cement = (Array.isArray(m.cement) ? m.cement : []).filter((n): n is number => typeof n === 'number' && n >= 0 && n <= SIZE.cement.w).slice(-CEMENT.most); // from 1.5 on
    return { woken: count(m.woken), startled: count(m.startled), metres: count(m.metres), threeHats: m.threeHats === true, ...(falls && { falls }), ...(stuck && { stuck }), ...(cement.length && { cement }) };
  };
  save.progress = {
    best: count(raw.best), closest: count(raw.closest) || undefined, missed: count(raw.missed), firstDone: raw.firstDone === true, chain: count(raw.chain), lids: count(raw.lids),
    walks: raw.walks === undefined && raw.firstDone === true ? EVENING.from : count(raw.walks), // from before this was counted: he knows the way
    seen: names(raw.sights).filter((id): id is SightId => (SIGHT_IDS as readonly string[]).includes(id)).slice(-SIGHTS.apart),
    deck: deck(isRecord(raw.evenings) ? raw.evenings : {}),
    wishes: names(raw.wishes).filter(isWish), list: list(raw.list), thought: count(raw.thought), home: count(raw.home), memory: memory(isRecord(raw.street) ? raw.street : {}),
    nearly: names(raw.nearly).filter((id): id is NearlyId => (NEARLY_IDS as readonly string[]).includes(id)), met: names(raw.met).filter((id): id is ObstacleId => (MEETS as readonly string[]).includes(id)),
    excuses: names(raw.excuses).filter(id => isTextKey(`fall.${id}`)),
    notes: names(raw.notes).filter((id): id is GagId => (GAG_ORDER as string[]).includes(id)),
  };
  const last = count(raw.last); // from before 1.3 there is none; one that lies beyond the record is not his
  if (last && last <= save.progress.best) save.progress.last = last;
  const photos = names(raw.photos).filter((id): id is PhotoId => (PHOTOS as readonly string[]).includes(id)); if (photos.length) save.progress.photos = photos; // from 1760 m on: a save from before has none
  refill(save.progress, !Array.isArray(raw.list)); // from before there was a list: the first three
  const s = isRecord(raw.settings) ? raw.settings : {};
  save.settings = {
    sound: s.sound !== false, music: s.music !== false, vibration: s.vibration !== false,
    calm: typeof s.calm === 'boolean' ? s.calm : undefined,
    language: isLang(s.language) ? s.language : undefined,
  };
  if (raw.lost !== undefined) save.lost = readLost(raw.lost);
  if (isBeat(raw.beat)) save.beat = raw.beat;
  if (isRecord(raw.tonight)) { const o = raw.tonight; save.street = { ...(o.off === true && { off: true }), ...(o.opened === true && { opened: true }), ...(o.lain === true && { lain: true }), ...(typeof o.here === 'boolean' ? { here: o.here } : o.lain === true && { here: true }), ...(count(o.left) > 0 && { left: count(o.left) }), nights: (Array.isArray(o.nights) ? o.nights : []).filter((n): n is [number, number] => Array.isArray(n) && n.length === 2 && n.every(count)).slice(-7) }; }
  if (count(raw.asked)) save.asked = count(raw.asked);
  return save;
}
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
