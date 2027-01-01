// Makes all the sounds the watch brings along, and puts them into one file: 24000 samples a second, 4 bits each (watch/native/sound.c reads it).
// node pack.mjs <out/sounds.bin> ; the names go to watch/sound/index.json, which is built into the game.
import { readFileSync, writeFileSync } from 'node:fs';
import { bake } from '../../src/audio/bake';
import { seedRnd } from '../../src/audio/dsp';
import { room } from '../../src/audio/room';

const RATE = 24000, CELL = 256, STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const MOVE = [-1, -1, -1, -1, 2, 4, 6, 8];

/** Fewer samples a second, and nothing left of what they could not hold. */
function slower(x: Float32Array, sr: number): Float32Array {
  if (sr === RATE) return x; const k = sr / RATE, n = Math.floor(x.length / k), out = new Float32Array(n), W = 24, cut = 0.94;
  for (let i = 0; i < n; i++) { const c = i * k, half = W * k; let s = 0; for (let j = Math.max(0, Math.ceil(c - half)); j <= Math.min(x.length - 1, c + half); j++) { const d = (j - c) / k, a = Math.PI * d * cut; s += x[j]! * (d ? Math.sin(a) / a : 1) * (0.5 + 0.5 * Math.cos((Math.PI * d) / W)); } out[i] = (s * cut) / k; }
  return out;
}
/** What nobody hears at the end is left away. */
function trim(x: Float32Array): Float32Array { let most = 0; for (const v of x) most = Math.max(most, Math.abs(v)); let n = x.length; while (n > 200 && Math.abs(x[n - 1]!) < most * 0.0012) n--; const out = x.slice(0, n), fade = Math.min(120, n); for (let i = 0; i < fade; i++) out[n - 1 - i]! *= i / fade; return out; }
function encode(x: Int16Array): Uint8Array {
  const cells = Math.ceil(x.length / CELL), out = new Uint8Array(cells * (4 + CELL / 2)); let idx = 0;
  for (let c = 0; c < cells; c++) {
    const first = x[c * CELL] ?? 0; let best = Infinity, kept: { b: Uint8Array; idx: number } | undefined;
    for (const start of c ? [idx, idx - 12, idx - 6, idx + 6, idx + 14, idx + 24] : [0, 10, 20, 30, 40, 50, 60, 70]) { // a knock begins louder than the silence before it would have it
      const from = Math.max(0, Math.min(88, start)), b = new Uint8Array(4 + CELL / 2); b[0] = first & 255; b[1] = (first >> 8) & 255; b[2] = from; let p = first, k = from, wrong = 0;
      for (let i = 0; i < CELL; i++) {
        const want = x[c * CELL + i] ?? 0, s = STEP[k]!; let d = want - p, n = 0; if (d < 0) { n = 8; d = -d; } let u = s >> 3; if (d >= s) { n |= 4; d -= s; u += s; } if (d >= s >> 1) { n |= 2; d -= s >> 1; u += s >> 1; } if (d >= s >> 2) { n |= 1; u += s >> 2; }
        p = Math.max(-32768, Math.min(32767, p + (n & 8 ? -u : u))); k = Math.max(0, Math.min(88, k + MOVE[n & 7]!)); b[4 + (i >> 1)]! |= n << (i & 1 ? 4 : 0); wrong += (want - p) ** 2;
      }
      if (wrong < best) { best = wrong; kept = { b, idx: k }; }
    }
    out.set(kept!.b, c * (4 + CELL / 2)); idx = kept!.idx;
  }
  return out;
}

seedRnd(20270101); const index: Record<string, [number, number, number]> = {}, heads: [at: number, length: number, gain: number, plain: number][] = [], parts: Uint8Array[] = []; let at = 0, seconds = 0;
const put = (b: Uint8Array, length: number, gain: number, plain = 0): void => { heads.push([at, length, gain, plain]); const full = new Uint8Array((b.length + 3) & ~3); full.set(b); parts.push(full); at += full.length; };
const whole = (x: Float32Array): [Int16Array, number] => { let most = 1e-9; for (const v of x) most = Math.max(most, Math.abs(v)); return [Int16Array.from(x, v => Math.round((v / most) * 32000)), most / 32000]; };
for (const line of readFileSync('watch/sound/names.txt', 'utf8').trim().split('\n')) {
  const [what, n = '1'] = line.split(' ') as [string, string?];
  for (let i = 0; i < Number(n); i++) { const { data, sr } = bake(what), x = trim(slower(data, sr)), [s, gain] = whole(x); if (!i) index[what] = [heads.length, Number(n), x.length]; put(encode(s), x.length, gain); seconds += x.length / RATE; }
}
const street = room(RATE), half = street.length >> 1; index.room = [heads.length, 1, street.length]; for (const ear of [street.slice(0, half), street.slice(half)]) { const [s, gain] = whole(ear); put(new Uint8Array(s.buffer), half, gain, 1); }
const head = Buffer.alloc(8 + heads.length * 16); head.write('HIK1'); head.writeUInt32LE(heads.length, 4); heads.forEach(([a, l, g, p], i) => { const o = 8 + i * 16; head.writeUInt32LE(a, o); head.writeUInt32LE(l, o + 4); head.writeFloatLE(g, o + 8); head.writeUInt32LE(p, o + 12); });
writeFileSync(process.argv[2]!, Buffer.concat([head, ...parts])); writeFileSync('watch/sound/index.json', JSON.stringify(index)); console.log(`${Object.keys(index).length} sounds, ${seconds.toFixed(0)} seconds, ${((head.length + at) / 1e6).toFixed(1)} MB`);
