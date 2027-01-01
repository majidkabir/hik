// What src/app/board.ts expects of a browser: a network, a key, a clock, somewhere to keep two lines. The other end is in watch/native/engine.c and watch/app/Outside.swift.
import type { Keys } from '../../src/app/board';
declare const __send: ((id: number, url: string, body?: string) => void) | undefined, __mail: () => string | undefined, __key: (drop: boolean) => number[] | undefined, __sign: (text: string) => number[] | undefined;
export const online = (): boolean => typeof __send === 'function';
const all = globalThis as unknown as Record<string, unknown>;

const open = new Map<number, (a: { ok: boolean; json(): Promise<unknown> } | undefined) => void>(), clocks: { at: number; then: () => void }[] = []; let next = 1;
/** Everything that the board asks has an end: `wait` in there stops it, and then nobody waits for the answer any more. */
export const fetchIt = ((url: string, o: { body?: string; signal?: { stop?: () => void } } = {}) => new Promise((good, bad) => {
  const id = next++; open.set(id, a => { if (a) good(a); else bad(new Error('no line')); }); if (o.signal) o.signal.stop = () => { if (open.delete(id)) bad(new Error('too late')); }; __send!(id, url, o.body);
})) as unknown as typeof fetch;
export const wait = (ms: number, then: () => void): void => { clocks.push({ at: Date.now() + ms, then }); };
/** At every picture: whose time has come, and what has come by post. */
export function post(): void {
  const t = Date.now(); for (let i = clocks.length - 1; i >= 0; i--) if (clocks[i]!.at <= t) { const [c] = clocks.splice(i, 1); c!.then(); }
  if (online()) for (let m = __mail(); m !== undefined; m = __mail()) { const a = m.indexOf(' '), b = m.indexOf(' ', a + 1), id = Number(m.slice(0, a)), status = Number(m.slice(a + 1, b)), text = m.slice(b + 1), done = open.get(id); open.delete(id); done?.(status ? { ok: status >= 200 && status < 300, json: async () => JSON.parse(text) as unknown } : undefined); }
}
/** Two lines of text, which go into the save. */
export function pocket(lines: Record<string, string>, changed: () => void): Storage { return { getItem: (k: string) => lines[k] ?? null, setItem: (k: string, v: string) => { lines[k] = v; changed(); }, removeItem: (k: string) => { delete lines[k]; changed(); } } as unknown as Storage; }
/** The key stays in the watch's keychain. In here there is only its public half. */
export const keys: Keys = { async get() { const b = __key(false); if (!b) throw new Error('no key'); return { publicKey: Uint8Array.from(b), privateKey: 'mine' } as unknown as CryptoKeyPair; }, async drop() { __key(true); } };

const K = new Uint32Array(64), H0 = new Uint32Array(8); { let n = 0; for (let p = 2; n < 64; p++) { let prime = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { prime = false; break; } if (!prime) continue; if (n < 8) H0[n] = (Math.sqrt(p) % 1) * 2 ** 32; K[n++] = (Math.cbrt(p) % 1) * 2 ** 32; } }
export function sha256(data: Uint8Array): Uint8Array {
  const n = data.length, size = ((n + 72) >> 6) << 6, m = new Uint8Array(size), v = new DataView(m.buffer), h = H0.slice(), w = new Int32Array(64); m.set(data); m[n] = 128; v.setUint32(size - 4, n * 8); v.setUint32(size - 8, Math.floor(n / 2 ** 29));
  for (let at = 0; at < size; at += 64) {
    for (let i = 0; i < 16; i++) w[i] = v.getInt32(at + i * 4); for (let i = 16; i < 64; i++) { const a = w[i - 15]!, b = w[i - 2]!; w[i] = w[i - 16]! + w[i - 7]! + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ a >>> 3) + ((b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ b >>> 10) | 0; }
    let [a, b, c, d, e, f, g, q] = h as unknown as [number, number, number, number, number, number, number, number];
    for (let i = 0; i < 64; i++) { const t = q + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[i]! + w[i]! | 0, u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0; q = g; g = f; f = e; e = d + t | 0; d = c; c = b; b = a; a = t + u | 0; }
    [a, b, c, d, e, f, g, q].forEach((x, i) => { h[i] = h[i]! + x; });
  }
  const out = new Uint8Array(32), o = new DataView(out.buffer); h.forEach((x, i) => o.setUint32(i * 4, x)); return out;
}
const utf8 = (s: string): Uint8Array => { const b: number[] = []; for (const ch of s) { const c = ch.codePointAt(0)!; if (c < 128) b.push(c); else if (c < 2048) b.push(192 | c >> 6, 128 | c & 63); else if (c < 65536) b.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63); else b.push(240 | c >> 18, 128 | c >> 12 & 63, 128 | c >> 6 & 63, 128 | c & 63); } return Uint8Array.from(b); };
all.TextEncoder ??= class { encode(s: string): Uint8Array { return utf8(s); } };
all.setTimeout ??= (then: () => void, ms = 0) => wait(ms, then);
all.AbortController ??= class { signal: { stop?: () => void } = {}; abort(): void { this.signal.stop?.(); } };
all.crypto ??= { subtle: {
  exportKey: async (_: string, k: Uint8Array) => k.slice().buffer, digest: async (_: string, d: Uint8Array) => sha256(d).buffer,
  sign: async (_: unknown, __: unknown, d: Uint8Array) => { let s = ''; for (const c of d) s += String.fromCharCode(c); const b = __sign(s); if (!b) throw new Error('no key'); return Uint8Array.from(b).buffer; }, // nothing but ASCII is ever signed
} };
