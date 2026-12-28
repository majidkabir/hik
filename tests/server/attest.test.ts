// App Attest with a made-up Apple: its certificates, its nonce, its counter (server/attest.ts).
import { beforeAll, describe, expect, it } from 'vitest';
import { checkAssertion, checkAttestation, readCbor, type AttestSettings } from '../../server/attest';

type Bytes = Uint8Array<ArrayBuffer>;
const cat = (...p: (Uint8Array | number[])[]): Bytes => { const all = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of p) { all.set(x, at); at += x.length; } return all; };
const sha = async (...p: Uint8Array[]): Promise<Bytes> => new Uint8Array(await crypto.subtle.digest('SHA-256', cat(...p))), words = (s: string): Bytes => new TextEncoder().encode(s) as Bytes;
const der = (tag: number, ...p: (Uint8Array | number[])[]): Bytes => { const b = cat(...p), n = b.length; return cat([tag, ...(n < 128 ? [n] : n < 256 ? [129, n] : [130, n >> 8, n & 255])], b); };
const oid = (hex: string): Bytes => der(6, Uint8Array.from(hex.match(/../g)!, h => parseInt(h, 16))), seq = (...p: Uint8Array[]): Bytes => der(48, ...p), name = (s: string): Bytes => seq(der(49, seq(oid('550403'), der(12, words(s)))));
const cbor = (v: unknown): Bytes => { const head = (k: number, n: number): number[] => (n < 24 ? [k << 5 | n] : n < 256 ? [k << 5 | 24, n] : [k << 5 | 25, n >> 8, n & 255]); if (v instanceof Uint8Array) return cat(head(2, v.length), v); if (typeof v === 'string') return cat(head(3, v.length), words(v)); if (Array.isArray(v)) return cat(head(4, v.length), ...v.map(cbor)); return cat(head(5, Object.keys(v as object).length), ...Object.entries(v as object).flatMap(([k, x]) => [cbor(k), cbor(x)])); };
const make = (curve = 'P-256') => crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: curve }, true, ['sign', 'verify']) as Promise<CryptoKeyPair>, raw = async (k: CryptoKeyPair): Promise<Bytes> => new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey));
async function sign(k: CryptoKeyPair, data: Uint8Array, hash = 'SHA-256'): Promise<Bytes> { const s = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash }, k.privateKey, cat(data))), half = s.length / 2, int = (b: Uint8Array): Bytes => { let i = 0; while (i < b.length - 1 && !b[i]) i++; return der(2, b[i]! > 127 ? [0] : [], b.slice(i)); }; return seq(int(s.slice(0, half)), int(s.slice(half))); }
async function certificate(subject: string, key: CryptoKeyPair, issuer: string, by: CryptoKeyPair, { ca = false, nonce, from = '250101000000Z', to = '350101000000Z' }: { ca?: boolean; nonce?: Uint8Array; from?: string; to?: string } = {}): Promise<Bytes> {
  const spki = new Uint8Array(await crypto.subtle.exportKey('spki', key.publicKey)), big = by.privateKey.algorithm as EcKeyAlgorithm, how = seq(oid(big.namedCurve === 'P-384' ? '2a8648ce3d040303' : '2a8648ce3d040302'));
  const more = [...(ca ? [seq(oid('551d13'), der(1, [255]), der(4, seq(der(1, [255]))))] : []), ...(nonce ? [seq(oid('2a864886f763640802'), der(4, seq(der(0xa1, der(4, nonce)))))] : [])];
  const tbs = seq(der(0xa0, der(2, [2])), der(2, [1]), how, name(issuer), seq(der(23, words(from)), der(23, words(to))), name(subject), spki, der(0xa3, seq(...more)));
  return seq(tbs, how, der(3, [0], await sign(by, tbs, big.namedCurve === 'P-384' ? 'SHA-384' : 'SHA-256')));
}

const APP = 'TEAM123456.com.majidkabir.hik', CHALLENGE = words('a number that was asked once'), now = (): number => Date.UTC(2027, 0, 1);
let root: CryptoKeyPair, middle: CryptoKeyPair, phone: CryptoKeyPair, o: AttestSettings;
beforeAll(async () => { root = await make('P-384'); middle = await make('P-384'); phone = await make(); o = { root: await certificate('Root', root, 'Root', root, { ca: true }), app: APP, now }; });
const authData = async (app = APP, count = 0, place: Uint8Array = cat(words('appattest'), new Uint8Array(7)), id?: Uint8Array): Promise<Bytes> => { const key = id ?? await sha(await raw(phone)); return cat(await sha(words(app)), [0x40, 0, 0, 0, count], place, [0, key.length], key); };
interface Change { data?: Uint8Array; nonce?: Uint8Array; leafBy?: CryptoKeyPair; middleCa?: boolean; to?: string; fmt?: string }
async function attest(c: Change = {}): Promise<Uint8Array> { const data = c.data ?? await authData(), nonce = c.nonce ?? await sha(data, await sha(CHALLENGE)); return checkAttestation(cbor({ fmt: c.fmt ?? 'apple-appattest', attStmt: { x5c: [await certificate('Leaf', phone, 'Middle', c.leafBy ?? middle, { nonce, to: c.to }), await certificate('Middle', middle, 'Root', root, { ca: c.middleCa ?? true })], receipt: new Uint8Array(3) }, authData: data }), await sha(await raw(phone)), CHALLENGE, o); }

describe('a phone that Apple vouches for', () => {
  it('is believed', async () => expect([...await attest()]).toEqual([...await raw(phone)]));
  it('and one that is wrong anywhere is not', async () => {
    const wrong: [string, () => Promise<Change>][] = [
      ['app', async () => ({ data: await authData('TEAM123456.com.somebody.else') })], ['count', async () => ({ data: await authData(APP, 1) })], ['place', async () => ({ data: await authData(APP, 0, words('appattestdevelop')) })],
      ['key', async () => ({ data: await authData(APP, 0, undefined, new Uint8Array(32)) })], ['nonce', async () => ({ nonce: new Uint8Array(32) })], ['certificates', async () => ({ leafBy: root })], ['certificates', async () => ({ middleCa: false })], ['certificates', async () => ({ to: '260101000000Z' })], ['form', async () => ({ fmt: 'none' })],
    ];
    for (const [why, change] of wrong) await expect(change().then(attest), why).rejects.toThrow(why);
    const other = o; o = { ...o, root: await certificate('Root', phone, 'Root', phone, { ca: true }) }; await expect(attest()).rejects.toThrow('certificates'); o = other;
  });
  it('a development key only where it is allowed', async () => { o = { ...o, development: true }; await expect(attest({ data: await authData(APP, 0, words('appattestdevelop')) })).resolves.toBeTruthy(); o = { ...o, development: false }; });
});
it('signs what it asks, and each time counts one further', async () => {
  const asked = words('/v1/ticket'), data = cat(await sha(words(APP)), [0x40, 0, 0, 0, 5]), signature = await sign(phone, await sha(data, await sha(asked))), object = cbor({ signature, authenticatorData: data }), point = await raw(phone);
  await expect(checkAssertion(object, point, 4, asked, o)).resolves.toBe(5); await expect(checkAssertion(object, point, 5, asked, o)).rejects.toThrow('count'); await expect(checkAssertion(object, point, 4, words('/v1/end'), o)).rejects.toThrow('signature'); await expect(checkAssertion(object, await raw(await make()), 4, asked, o)).rejects.toThrow('signature'); await expect(checkAssertion(object, point, 4, asked, { app: 'x' })).rejects.toThrow('app');
});
it('rubbish is refused, and never hangs', () => { for (const b of [[], [0xbf], [0x5a, 255, 255, 255, 255], [0xa1, 1, 1], Array<number>(50).fill(0x81), [0xa2, 0x61, 97, 1, 0x61, 97, 2], [1, 1]]) expect(() => readCbor(Uint8Array.from(b))).toThrow(); });
