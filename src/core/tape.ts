// The touches of one walk, small enough to send: when a finger came down and when it went up, counted in steps of the walk. Pieces of a tape can be laid end to end.
// One number for each touch: the steps since the one before, plus one. 0 comes before a touch that is not the other way round from the last (two fingers, or a pause), so that a direction is hardly ever written.
// The numbers are in bytes of seven bits, the bytes in base64url. This file knows nothing about the game and needs no other: the server reads it, too (server/walks.ts).

export interface Touch { step: number; down: boolean }
/** Where a tape has got to, so that the next piece can go on from there. */
export interface Place { step: number; down: boolean }
export const START: Readonly<Place> = { step: 0, down: false };

/** Adds a touch to the bytes, and moves `at` on. */
export function put(bytes: number[], at: Place, { step, down }: Touch): void {
  if (down === at.down) bytes.push(0);
  let n = step - at.step + 1;
  while (n > 127) { bytes.push(n % 128 + 128); n = Math.floor(n / 128); }
  bytes.push(n); at.step = step; at.down = down;
}
/** All touches in these bytes, or nothing if they are not exactly what `put` would have written. `at` is moved to the end of them. */
export function read(bytes: ArrayLike<number>, at: Place = { ...START }): Touch[] | undefined {
  const touches: Touch[] = [];
  for (let i = 0; i < bytes.length;) {
    const twice = bytes[i] === 0; if (twice) i++;
    let n = 0, times = 1, b: number;
    do {
      if (i >= bytes.length || times > 128 ** 3) return undefined; // cut off in the middle of a number, or a number that no walk needs
      b = bytes[i++]!; n += b % 128 * times; times *= 128;
    } while (b >= 128);
    if (b === 0) return undefined; // the same number has a shorter way to be written
    at.step += n - 1; at.down = twice ? at.down : !at.down;
    touches.push({ step: at.step, down: at.down });
  }
  return touches;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const VALUES: ReadonlyMap<string, number> = new Map([...LETTERS].map((c, i) => [c, i]));
export function toText(bytes: ArrayLike<number>): string {
  let text = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]!, b = bytes[i + 1], c = bytes[i + 2], n = a * 65536 + (b ?? 0) * 256 + (c ?? 0);
    text += LETTERS[n >> 18]! + LETTERS[n >> 12 & 63]! + (b === undefined ? '' : LETTERS[n >> 6 & 63]!) + (c === undefined ? '' : LETTERS[n & 63]!);
  }
  return text;
}
/** The bytes, or nothing if there is another way to write them, or no way. */
export function toBytes(text: string): Uint8Array | undefined {
  const rest = text.length % 4, bytes = new Uint8Array(Math.floor(text.length * 3 / 4));
  if (rest === 1) return undefined;
  for (let i = 0, o = 0; i < text.length; i += 4) {
    let n = 0;
    for (let k = 0; k < 4; k++) { const v = i + k < text.length ? VALUES.get(text[i + k]!) : 0; if (v === undefined) return undefined; n = n * 64 + v; }
    for (const b of [n >> 16, n >> 8 & 255, n & 255]) if (o < bytes.length) bytes[o++] = b; else if (b) return undefined; // bits that belong to nothing
  }
  return bytes;
}
