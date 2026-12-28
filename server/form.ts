// Nothing that comes in is trusted: it has exactly these fields, and in each exactly this kind of thing.
type Check<T> = (v: unknown) => v is T;
type Of<F> = { [K in keyof F]: F[K] extends Check<infer T> ? T : never };

export const text = (from: number, to: number): Check<string> => (v): v is string => typeof v === 'string' && v.length >= from && v.length <= to && /^[\w.-]*$/.test(v); // letters, digits, - _ and .
export const whole = (from: number, to: number): Check<number> => (v): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= from && v <= to;
export const number = (from: number, to: number): Check<number> => (v): v is number => typeof v === 'number' && Number.isFinite(v) && v >= from && v <= to;
export const oneOf = <T extends string>(...list: T[]): Check<T> => (v): v is T => list.includes(v as T);
export const listOf = <T>(one: Check<T>, most: number): Check<T[]> => (v): v is T[] => Array.isArray(v) && v.length <= most && v.every(one);
export const maybe = <T>(one: Check<T>): Check<T | undefined> => (v): v is T | undefined => v === undefined || one(v);

export function readForm<F extends Record<string, Check<unknown>>>(json: string, fields: F): Of<F> | undefined {
  let raw: unknown; try { raw = JSON.parse(json); } catch { return undefined; }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined;
  const all = raw as Record<string, unknown>;
  if (Object.keys(all).some(k => !Object.hasOwn(fields, k))) return undefined;
  return Object.keys(fields).every(k => fields[k]!(Object.hasOwn(all, k) ? all[k] : undefined)) ? all as Of<F> : undefined;
}
