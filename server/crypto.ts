// Signatures and seals, with WebCrypto only, so that it runs in a Worker and in Node.
import { toBytes, toText } from '../src/core/tape';

const utf8 = new TextEncoder();
export const bytesOf = (text: string): Uint8Array<ArrayBuffer> => utf8.encode(text) as Uint8Array<ArrayBuffer>;
const own = (b: Uint8Array): Uint8Array<ArrayBuffer> => new Uint8Array(b);
export async function hash(data: string | Uint8Array, letters = 22): Promise<string> {
  return toText(new Uint8Array(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? bytesOf(data) : own(data)))).slice(0, letters);
}
/** Whose key this is: 65 bytes, a point on P-256. */
export const kidOf = (key: string): Promise<string> => hash(key);
/** What others may see of him. Nobody can get from here to the key. */
export const idOf = async (kid: string): Promise<string> => hash(`id.${kid}`, 12);

export async function isSigned(key: string, signature: string, text: string): Promise<boolean> {
  const point = toBytes(key), sign = toBytes(signature);
  if (point?.length !== 65 || point[0] !== 4 || sign?.length !== 64) return false;
  try {
    const k = await crypto.subtle.importKey('raw', own(point), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); // refuses what is not on the curve
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, own(sign), bytesOf(text));
  } catch { return false; }
}

export type Sealed = readonly (string | number)[];
/** Slips of paper that only this server can have written. It gives them away and forgets them; whoever brings one back has been here. `kind`: what it is, so that none can pass for another. */
export interface Sealer { seal(kind: string, what: Sealed): Promise<string>; open(kind: string, slip: string): Promise<Sealed | undefined>; mark(text: string): Promise<string> }
export function createSealer(secret: string): Sealer {
  if (secret.length < 32) throw new Error('BOARD_SECRET is missing or shorter than 32 letters');
  let ready: CryptoKey | undefined; // the key, never a promise of it: in a Worker one request must not wait for what another has begun
  const key = async (): Promise<CryptoKey> => ready ??= await crypto.subtle.importKey('raw', bytesOf(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  const sign = async (text: string): Promise<string> => toText(new Uint8Array(await crypto.subtle.sign('HMAC', await key(), bytesOf(text))));
  return {
    async seal(kind, what) { const text = toText(bytesOf(JSON.stringify([kind, ...what]))); return `${text}.${await sign(text)}`; },
    async open(kind, slip) {
      const [text, seal, more] = slip.split('.'), mac = seal && toBytes(seal);
      if (!text || !mac || more !== undefined || !await crypto.subtle.verify('HMAC', await key(), own(mac), bytesOf(text))) return undefined;
      const [is, ...what] = JSON.parse(new TextDecoder().decode(toBytes(text)!)) as [string, ...Sealed];
      return is === kind ? what : undefined;
    },
    mark: sign, // for what must not be readable: addresses, for a day, in memory only
  };
}
