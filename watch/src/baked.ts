// In the place of src/audio/bake.ts: a watch does not make its sounds, it brings them along. Two ears in one array: the room, which desk.ts takes apart.
import { ready, type Ready } from './card';
export interface Baked { data: Float32Array; sr: number }
export function bake(what: string): Baked { const r = ready(what), data: Ready = { ...r, subarray: () => r }; return { data: data as unknown as Float32Array, sr: 24000 }; }
