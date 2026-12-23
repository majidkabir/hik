// What is kept between visits. If the phone will not keep it, the game still runs.
import type { GagId, Lang } from '../contract';
import { createProgress, type Progress } from '../core/run';
import { GAG_ORDER, LATER } from '../core/tuning';
import { isTextKey } from '../content/strings';

export const KEY = 'hik';
const VERSION = 1;

export interface Settings { sound: boolean; music: boolean; vibration: boolean; calm?: boolean; language?: Lang } // not set: as the phone has it
export interface Save { progress: Progress; settings: Settings }

const fresh = (): Save => ({ progress: createProgress(), settings: { sound: true, music: true, vibration: true } });

export function load(store: Storage | undefined = storage()): Save {
  try { return read(JSON.parse(store?.getItem(KEY) ?? 'null')); } catch { return fresh(); }
}
/** Returns what it wrote, or would have written, so that a copy can be kept elsewhere. */
export function keep({ progress: p, settings }: Save, store: Storage | undefined = storage()): string {
  const text = JSON.stringify({
    version: VERSION, best: p.best, closest: p.closest, missed: p.missed, excuses: p.excuses, notes: p.notes, firstDone: p.firstDone, chain: p.chain, lids: p.lids, walks: p.walks, settings,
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
  const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const names = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : []);
  save.progress = {
    best: count(raw.best), closest: count(raw.closest) || undefined, missed: count(raw.missed), firstDone: raw.firstDone === true, chain: count(raw.chain), lids: count(raw.lids),
    walks: raw.walks === undefined && raw.firstDone === true ? LATER.goes : count(raw.walks), // from before this was counted: he knows the way
    excuses: names(raw.excuses).filter(id => isTextKey(`fall.${id}`)),
    notes: names(raw.notes).filter((id): id is GagId => (GAG_ORDER as string[]).includes(id)),
  };
  const s = isRecord(raw.settings) ? raw.settings : {};
  save.settings = {
    sound: s.sound !== false, music: s.music !== false, vibration: s.vibration !== false,
    calm: typeof s.calm === 'boolean' ? s.calm : undefined,
    language: s.language === 'en' || s.language === 'da' ? s.language : undefined,
  };
  return save;
}
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
