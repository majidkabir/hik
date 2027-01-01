// Writes watch/sound/names.txt: which sounds the watch has to bring along, and how many different ones of each. Everything that anybody can ask for by name,
// and of the notes every third one around those that somebody did ask for in many evenings. Five minutes of work, and only after something new has got a sound:
// npx esbuild watch/sound/list.ts --bundle --platform=node --format=esm --outfile=/tmp/list.mjs && node /tmp/list.mjs
import { writeFileSync } from 'node:fs';
import { ready } from '../../src/audio/bake';
import { evening } from '../../src/audio/evening';
import { HUGE, KINDS } from '../../src/audio/hic';
import { CLUCKS } from '../../src/audio/key';
import { LAST } from '../../src/audio/lastnote';
import { MORE } from '../../src/audio/passing';
import { KIT } from '../../src/audio/sounds';
import { VOICES } from '../../src/audio/voices';

const FEET = ['shoe', 'sock', 'land', 'alight', 'pshoe', 'psock', 'mp'], EVENINGS = 8, MINUTES = 40;
class Silent { length: number; sampleRate: number; duration: number; constructor(o: { length: number; sampleRate: number }) { this.length = o.length; this.sampleRate = o.sampleRate; this.duration = o.length / o.sampleRate; } getChannelData(): { set(): void } { return { set() {} }; } }

const out = new Map<string, number>(), add = (what: string, n = 1): void => { out.set(what, Math.max(n, out.get(what) ?? 0)); };
for (const n of [...Object.keys(KIT), ...Object.keys(MORE)]) add(`kit:${n}`, FEET.includes(n) ? 5 : n in VOICES ? 3 : 2);
for (const k of Object.keys(KINDS)) { add(`hic:${k}`, 3); add(`hic:~${k}`); } for (let i = 0; i < HUGE; i++) add(`hic:huge${i}`, 2);
add('hic:small', 8); add('hic:~small', 2); add('hic:mid', 5); add('hic:slip', 3); add('hic:cone', 2); add('hic:itself', 2); for (let i = 1; i < 7; i++) add(`hic:answer${i}`);
for (const m of CLUCKS) for (let i = 0; i < 3; i++) add(`cluck:${m}:${i}`); for (const n of Object.keys(LAST)) add(`end:${n}`); add('leak');
(globalThis as { AudioBuffer?: unknown }).AudioBuffer = Silent; const asked = new Set<string>();
ready.at = what => { asked.add(what); return { data: { length: 12000 } as Float32Array, sr: 24000 }; };
for (let i = 0; i < EVENINGS; i++) evening(MINUTES, 100 + i * 7, true, undefined, undefined, i % 3 ? 300 * i : undefined);
for (const w of asked) { const [kind, a, b] = w.split(':'); if (kind === 'room' || kind === 'hic' || kind === 'kit') continue; add(kind === 'inst' || kind === 'back' ? `inst:${a}:${Math.round(Number(b) / 3) * 3}` : w); }
writeFileSync('watch/sound/names.txt', [...out].sort(([a], [b]) => (a < b ? -1 : 1)).map(([w, n]) => (n > 1 ? `${w} ${n}` : w)).join('\n') + '\n'); console.log(out.size, 'sounds');
