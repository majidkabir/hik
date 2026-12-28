// Apple's App Attest: Apple vouches that a key was made by the real app on a real iPhone. A module of its own, NOT switched on: nothing calls it yet (server/README.md says how it would be plugged in, and what it costs).
// Written from Apple's description "Validating apps that connect to your server", with WebCrypto only. Tested with a made-up Apple (tests/server/attest.test.ts), not yet with a real phone.
const same = (a: Uint8Array, b: Uint8Array): boolean => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a[i]! ^ (b[i] ?? 0); return d === 0; };
const own = (b: Uint8Array): Uint8Array<ArrayBuffer> => new Uint8Array(b);
const sha = async (...parts: Uint8Array[]): Promise<Uint8Array> => { const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; } return new Uint8Array(await crypto.subtle.digest('SHA-256', all)); };
const words = (text: string): Uint8Array => new TextEncoder().encode(text);

// ---------- CBOR, as much of it as Apple uses ----------
type Cbor = number | Uint8Array | string | Cbor[] | { [key: string]: Cbor };
export function readCbor(bytes: Uint8Array): Cbor {
  let at = 0;
  const take = (n: number): Uint8Array => { if (n < 0 || at + n > bytes.length) throw new Error('cbor: too short'); at += n; return bytes.subarray(at - n, at); };
  function one(depth: number): Cbor {
    if (depth > 6) throw new Error('cbor: too deep');
    const first = take(1)[0]!, kind = first >> 5, low = first & 31; if (low > 26) throw new Error('cbor: not here');
    const n = low < 24 ? low : take(1 << (low - 24)).reduce((v, b) => v * 256 + b, 0);
    if (kind === 0) return n;
    if (kind === 2) return take(n);
    if (kind === 3) return new TextDecoder('utf-8', { fatal: true }).decode(take(n));
    if (kind === 4) { if (n > 16) throw new Error('cbor: too long'); return Array.from({ length: n }, () => one(depth + 1)); }
    if (kind === 5) { if (n > 16) throw new Error('cbor: too long'); const map: Record<string, Cbor> = Object.create(null) as Record<string, Cbor>; for (let i = 0; i < n; i++) { const k = one(depth + 1); if (typeof k !== 'string' || k in map) throw new Error('cbor: key'); map[k] = one(depth + 1); } return map; }
    throw new Error('cbor: not here');
  }
  const value = one(0); if (at !== bytes.length) throw new Error('cbor: more behind it');
  return value;
}

// ---------- DER and certificates ----------
interface Der { tag: number; body: Uint8Array; whole: Uint8Array }
function readDer(bytes: Uint8Array): Der[] {
  const list: Der[] = [];
  for (let at = 0; at < bytes.length;) {
    const from = at, tag = bytes[at++]!; let n = bytes[at++]; if (n === undefined) throw new Error('der: too short');
    if (n > 127) { const more = n & 127; if (more < 1 || more > 3 || at + more > bytes.length) throw new Error('der: length'); n = 0; for (let i = 0; i < more; i++) n = n * 256 + bytes[at++]!; }
    if (at + n > bytes.length) throw new Error('der: too short');
    list.push({ tag, body: bytes.subarray(at, at + n), whole: bytes.subarray(from, at + n) }); at += n;
  }
  return list;
}
const P256 = '2a8648ce3d030107', P384 = '2b81040022', ECDSA_256 = '2a8648ce3d040302', ECDSA_384 = '2a8648ce3d040303', NONCE = '2a864886f763640802', BASIC = '551d13';
const hex = (b: Uint8Array): string => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
interface Certificate { signed: Uint8Array; hash: 'SHA-256' | 'SHA-384'; signature: Uint8Array; issuer: string; subject: string; from: number; to: number; curve: 'P-256' | 'P-384'; point: Uint8Array; more: Map<string, Uint8Array> }
export function readCertificate(bytes: Uint8Array): Certificate {
  const [outer, ...rest] = readDer(bytes); if (!outer || rest.length || outer.tag !== 0x30) throw new Error('certificate');
  const [tbs, algorithm, bits] = readDer(outer.body), parts = readDer(tbs!.body); if (parts[0]?.tag === 0xa0) parts.shift(); // the version
  const [, , issuer, valid, subject, info, ...others] = parts, [kind, key] = readDer(info!.body), curve = hex(readDer(kind!.body)[1]!.body), how = hex(readDer(algorithm!.body)[0]!.body);
  if ((curve !== P256 && curve !== P384) || (how !== ECDSA_256 && how !== ECDSA_384)) throw new Error('certificate: another kind of key');
  const time = (d: Der): number => { const t = new TextDecoder().decode(d.body), y = d.tag === 0x17 ? (Number(t.slice(0, 2)) < 50 ? '20' : '19') + t : t; return Date.UTC(+y.slice(0, 4), +y.slice(4, 6) - 1, +y.slice(6, 8), +y.slice(8, 10), +y.slice(10, 12), +y.slice(12, 14)); };
  const [from, to] = readDer(valid!.body).map(time) as [number, number], more = new Map<string, Uint8Array>(), ext = others.find(o => o.tag === 0xa3);
  if (ext) for (const e of readDer(readDer(ext.body)[0]!.body)) { const f = readDer(e.body); more.set(hex(f[0]!.body), f.at(-1)!.body); }
  return { signed: tbs!.whole, hash: how === ECDSA_256 ? 'SHA-256' : 'SHA-384', signature: bits!.body.subarray(1), issuer: hex(issuer!.whole), subject: hex(subject!.whole), from, to, curve: curve === P256 ? 'P-256' : 'P-384', point: key!.body.subarray(1), more };
}
/** Two numbers one behind the other, as WebCrypto wants them, instead of DER. */
function plainSignature(der: Uint8Array, size: number): Uint8Array<ArrayBuffer> | undefined {
  const [outer] = readDer(der), two = readDer(outer!.body), out = new Uint8Array(2 * size); if (two.length !== 2) return undefined;
  for (const [i, n] of two.entries()) { let b = n.body; while (b.length > size && b[0] === 0) b = b.subarray(1); if (b.length > size) return undefined; out.set(b, (i + 1) * size - b.length); }
  return out;
}
async function signs(by: Pick<Certificate, 'curve' | 'point'>, hash: string, signature: Uint8Array, signed: Uint8Array): Promise<boolean> {
  const plain = plainSignature(signature, by.curve === 'P-256' ? 32 : 48); if (!plain) return false;
  const key = await crypto.subtle.importKey('raw', own(by.point), { name: 'ECDSA', namedCurve: by.curve }, false, ['verify']);
  return crypto.subtle.verify({ name: 'ECDSA', hash }, key, plain, own(signed));
}

// ---------- what Apple says ----------
export interface AttestSettings { /** Apple's "App Attestation Root CA", DER. From the environment: https://www.apple.com/certificateauthority/private/ */ root: Uint8Array; /** `<team id>.<bundle id>` */ app: string; /** Also keys of apps that run from Xcode. Never on the real server. */ development?: boolean; now(): number }
const parse = (data: Uint8Array): { app: Uint8Array; flags: number; count: number } => { if (data.length < 37) throw new Error('data'); return { app: data.subarray(0, 32), flags: data[32]!, count: new DataView(data.buffer, data.byteOffset + 33, 4).getUint32(0) }; };

/** Once for each phone. `keyId`: as the phone gave it, bytes. `challenge`: what the server had asked it to sign. The point of the key to remember, or an Error that says what is wrong. */
export async function checkAttestation(object: Uint8Array, keyId: Uint8Array, challenge: Uint8Array, o: AttestSettings): Promise<Uint8Array> {
  const fail = (why: string): never => { throw new Error(`attestation: ${why}`); };
  const { fmt, attStmt, authData } = readCbor(object) as { fmt: string; attStmt: { x5c: Uint8Array[] }; authData: Uint8Array };
  if (fmt !== 'apple-appattest' || !(authData instanceof Uint8Array) || !Array.isArray(attStmt?.x5c) || attStmt.x5c.length !== 2 || !attStmt.x5c.every(c => c instanceof Uint8Array)) return fail('form');
  const [leaf, middle] = attStmt.x5c.map(readCertificate) as [Certificate, Certificate], root = readCertificate(o.root), now = o.now();
  for (const [c, by] of [[leaf, middle], [middle, root], [root, root]] as const) if (c.issuer !== by.subject || now < c.from || now > c.to || !await signs(by, c.hash, c.signature, c.signed)) fail('certificates');
  for (const c of [middle, root]) { const basic = c.more.get(BASIC), inside = basic && readDer(readDer(basic)[0]!.body)[0]; if (inside?.tag !== 1 || !inside.body[0]) fail('certificates'); } // may they sign others?
  const nonce = await sha(authData, await sha(challenge)), extension = leaf.more.get(NONCE); if (!extension) return fail('nonce');
  const said = readDer(readDer(readDer(extension)[0]!.body)[0]!.body)[0]; if (said?.tag !== 4 || !same(said.body, nonce)) fail('nonce');
  if (!same(await sha(leaf.point), keyId)) fail('key');
  const data = parse(authData); if (!same(data.app, await sha(words(o.app)))) fail('app');
  if (data.count !== 0) fail('count');
  const where = authData.subarray(37, 53), real = same(where, new Uint8Array([...words('appattest'), 0, 0, 0, 0, 0, 0, 0])), test = same(where, words('appattestdevelop')); if (!real && !(test && o.development)) fail('place');
  const length = authData[53]! * 256 + authData[54]!; if (!same(authData.subarray(55, 55 + length), keyId)) fail('key');
  return own(leaf.point);
}
/** With every question from then on. `count`: the last one; the new one, or an Error. */
export async function checkAssertion(object: Uint8Array, point: Uint8Array, count: number, asked: Uint8Array, o: Pick<AttestSettings, 'app'>): Promise<number> {
  const { signature, authenticatorData } = readCbor(object) as { signature: Uint8Array; authenticatorData: Uint8Array };
  if (!(signature instanceof Uint8Array) || !(authenticatorData instanceof Uint8Array)) throw new Error('assertion: form');
  if (!await signs({ curve: 'P-256', point }, 'SHA-256', signature, await sha(authenticatorData, await sha(asked)))) throw new Error('assertion: signature');
  const data = parse(authenticatorData); if (!same(data.app, await sha(words(o.app)))) throw new Error('assertion: app');
  if (data.count <= count) throw new Error('assertion: count');
  return data.count;
}
