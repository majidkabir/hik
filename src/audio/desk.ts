// The mixing desk: the way from a sound to the speaker, the shelf of finished sounds, and what is playing now.
import type { PlaceId } from '../contract';
import { bake } from './bake';
import { clamp, rnd, seedRnd } from './dsp';
import { amp, gain, MIX, SEND } from './mix';
import type { Name } from './sounds';
import { VOICES } from './voices';

/** For measuring. spy hears about everything anybody says, heard about every sound that is played, late about every one that was not ready. */
export interface AudioOptions {
  ctx?: BaseAudioContext; seed?: number;
  spy?: (name: string, at: number) => void; heard?: (slot: string, at: number, db: number, seconds: number) => void; late?: (slot: string) => void;
}
/** shut: cannot be said with a hiccup in the mouth. dip: somebody else, who only lowers his voice. */
type Says = 'shut' | 'dip';
export interface Live { src: AudioBufferSourceNode; gain: GainNode; pan?: StereoPannerNode; far?: GainNode; from: number; band: boolean; away?: boolean; says?: Says }
/** tail: how fast it dies after `len`. bend: it starts so many semitones off. from: where in the recording, in seconds. */
export interface PlayOptions { t?: number; db: number; rate?: number; tail?: number; bend?: number; from?: number; pan?: number; len?: number; band?: boolean; away?: boolean; to?: AudioNode; says?: Says; /** so much more of it into the street */ far?: number }
/** tuned: at exactly this speed, because it is a note. Everything else is never quite the same twice. */
export interface HitOptions { t?: number; rate?: number; pan?: number; band?: boolean; tuned?: boolean }

const VARIANTS = 3, STEPS = 8;    // of every noise, and of the feet, which are heard most
/** Said once and then made again, so that nobody ever repeats himself exactly. */
const MOUTHFUL = 2;
const MOST = 44;                  // sounds at once
const NOTES = 120;                 // of these, notes
const SHELF = 13e6;               // samples kept, 52 MB of them; the one that has not been used for longest goes first, but never a hiccup that lies ready
const HIS: ReadonlySet<string> = new Set<Name>(['mumble', 'ohq', 'proud', 'cones']), FEET: ReadonlySet<string> = new Set<Name>(['shoe', 'sock', 'land', 'alight', 'pshoe', 'psock', 'mp']);
const isVoice = (n: Name): boolean => n in VOICES;
/** The master: the slow compressor for what a phone can play, the limiter for what it cannot, and where the two part (Hz). */
const COMP = { thr: -26, ratio: 3, attack: 0.02, release: 0.3 }, BASS = { thr: -24, ratio: 6, attack: 0.008, release: 0.2, trim: -3 }, SPLIT = 300, PRESENCE = [2200, 4] as const; // trim: when the top is held down the bottom is not, so it starts a little lower. PRESENCE: Hz and dB of a shelf, for a loudspeaker the size of a coin

export type Desk = ReturnType<typeof createDesk>;

export function createDesk(o: AudioOptions) {
  let ctx: BaseAudioContext | undefined, full = 0;
  let master!: GainNode, pre!: GainNode, clear!: GainNode, front!: GainNode, weather!: BiquadFilterNode, fx!: GainNode, voice!: GainNode, music!: GainNode, behind!: GainNode, wall!: BiquadFilterNode, echo!: GainNode;
  let toStreet!: GainNode, theEnd!: GainNode, send!: GainNode, back!: GainNode, tails!: GainNode, again!: GainNode, verb: ConvolverNode | undefined, roomSlot = '';
  const shelf = new Map<string, AudioBuffer>(), asked = new Set<string>(), live = new Set<Live>();
  const seed = o.seed ?? (Date.now() & 0x7fffffff);
  let later: { at: number; go: () => void; his: boolean; keep?: boolean }[] = [];
  seedRnd(seed);

  // ---------- making sounds. The worker makes them ahead of time; whatever is missing is made on the spot.
  const named = new WeakMap<AudioBuffer, string>();
  let baker: Worker | undefined;
  /** What was ordered: things in the street first, then notes for somebody who is not playing yet. */
  const soonest: string[] = [], whenever: string[] = [], sent = new Set<string>(), next = (): string | undefined => soonest.shift() ?? whenever.shift();
  /** What is needed at any moment, and never thrown away: an hour is long enough to fill the shelf several times. */
  const kept = new Set<string>(), keep = (slots: readonly string[]): void => { for (const s of slots) kept.add(s); };
  const forget = (slot: string): void => { full -= shelf.get(slot)?.length ?? 0; shelf.delete(slot); };
  const put = (slot: string, data: Float32Array, sr: number): AudioBuffer => {
    const b = new AudioBuffer({ length: data.length, numberOfChannels: 1, sampleRate: sr }); // needs no context, so it can come first
    b.getChannelData(0).set(data); forget(slot); shelf.set(slot, b); full += b.length; if (o.heard) named.set(b, slot); asked.delete(slot);
    while (full > SHELF) { // the neighbours' notes first: they come once and are gone
      let notes = 0, old: string | undefined, note: string | undefined; for (const k of shelf.keys()) if (k !== slot) if (k.startsWith('inst:')) { notes++; if (!note && !kept.has(k)) note = k; } else if (!old && !k.startsWith('hic:') && !k.startsWith('cluck:') && !kept.has(whatIs(k))) old = k;
      const out = notes > NOTES ? note : old ?? note; if (!out) break; forget(out);
    }
    return b;
  };
  /** Something has been made. The street is not a sound, and goes to the desk instead of the shelf. */
  const arrived = (slot: string, data: Float32Array, sr: number): void => { if (slot === roomSlot) { asked.delete(slot); furnish(data, sr); } else put(slot, data, sr); };
  if (!o.ctx && typeof Worker !== 'undefined') {
    try {
      baker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      baker.onmessage = (e: MessageEvent<{ slot: string; data: Float32Array; sr: number }>) => { sent.delete(e.data.slot); arrived(e.data.slot, e.data.data, e.data.sr); pump(); };
      baker.onerror = () => { baker = undefined; soonest.push(...sent); sent.clear(); }; // then it is done here, a little at a time
      baker.postMessage({ seed: seed ^ 0x5bd1e995 });
    } catch { baker = undefined; }
  }
  /** A slot is a name with '#' and the number of the version behind it. */
  const whatIs = (slot: string): string => slot.split('#')[0]!;
  function want(slot: string): void {
    const there = shelf.get(slot); if (there) { shelf.delete(slot); shelf.set(slot, there); return; } // it is needed soon, so it must not be the next to go
    if (asked.has(slot)) return;
    asked.add(slot);
    (slot.startsWith('inst:') ? whenever : soonest).push(slot); pump();
  }
  /** Only a few at a time go to the worker, so that something urgent can still get in front. */
  function pump(): void { while (baker && sent.size < 3) { const slot = next(); if (!slot) return; if (shelf.has(slot)) { asked.delete(slot); continue; } sent.add(slot); baker.postMessage({ slot, what: whatIs(slot) }); } }
  /** Without a worker: one sound every third frame. */
  let nap = 0;
  function bakeOne(): void {
    nap = (nap + 1) % 3;
    if (nap || baker) return;
    for (let slot = next(); slot; slot = next()) if (!shelf.has(slot)) { const b = bake(whatIs(slot)); arrived(slot, b.data, b.sr); return; }
  }
  function get(slot: string): AudioBuffer {
    const b = shelf.get(slot);
    if (b) { shelf.delete(slot); shelf.set(slot, b); return b; }
    o.late?.(slot);
    const made = bake(whatIs(slot)); return put(slot, made.data, made.sr);
  }
  /** For sounds that must never come twice: takes it off the shelf and orders the next. */
  function take(slot: string, again = true): AudioBuffer { const b = get(slot); forget(slot); if (again) want(slot); return b; }

  const lastOf = new Map<Name, number>();
  const versions = (n: Name): number => (isVoice(n) ? MOUTHFUL : FEET.has(n) ? STEPS : VARIANTS);
  function version(n: Name): string { // never the same one twice running, and rather one that is ready
    const many = versions(n), was = lastOf.get(n) ?? -1, free = Array.from({ length: many }, (_, i) => i).filter((i) => i !== was);
    const ready = free.filter((i) => shelf.has(`kit:${n}#${i}`)), from = ready.length ? ready : free, i = from[Math.floor(rnd() * from.length)]!;
    lastOf.set(n, i); return `kit:${n}#${i}`;
  }
  const wantKit = (names: readonly Name[], many?: number): void => { for (const n of names) for (let i = 0; i < Math.min(many ?? 9, versions(n)); i++) want(`kit:${n}#${i}`); };

  // ---------- the way out
  function build(c: BaseAudioContext, on: boolean): void {
    ctx = c; live.clear(); later = []; // built again on another sound card: what was playing or waiting belonged to the old one

    // Always two channels: a filter forgets where it was when its input goes from mono to stereo, and that is a loud click.
    const two = <N extends AudioNode>(n: N): N => { n.channelCount = 2; n.channelCountMode = 'explicit'; return n; };
    const vol = (v: number, to?: AudioNode): GainNode => { const n = two(c.createGain()); n.gain.value = v; if (to) n.connect(to); return n; };
    const filter = (type: BiquadFilterType, f: number, q: number, to: AudioNode, db = 0): BiquadFilterNode => {
      const n = two(c.createBiquadFilter()); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = db; n.connect(to); return n;
    };
    const roof = c.createWaveShaper(), curve = new Float32Array(2049); // nothing gets past 0.89, and it bends before it stops
    for (let i = 0; i < 2049; i++) {
      const x = (i / 1024 - 1) * 2, a = Math.abs(x);
      curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.29 * Math.tanh((a - 0.6) / 0.29));
    }
    roof.curve = curve; roof.connect(c.destination);
    master = vol(0, vol(0.5, roof)); // the curve covers -2..2
    // ---- The end of it all goes out the way it always did: one fast limiter that has nothing to do, and no room. See `ending`.
    const lim = two(c.createDynamicsCompressor());
    lim.threshold.value = -9; lim.knee.value = 4; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.12;
    lim.connect(master);
    clear = vol(gain(MIX.end), filter('highpass', 40, 0.6, lim)); // past the weather, and past the silence
    // ---- Everything else is mastered for a phone. One slow compressor lifts the street towards the hiccups (anything over COMP.thr is let through
    // for 20 ms and then held at 3 to 1), and it only hears what a phone can play: what is below SPLIT goes round it, through a limiter of
    // its own, so that the bass of a house or a tuba can never push the rest down. Both add the same 6 ms; the roof above catches what is too quick for them.
    const squeeze = (thr: number, ratio: number, attack: number, release: number, to: AudioNode): DynamicsCompressorNode => {
      const n = two(c.createDynamicsCompressor()); n.threshold.value = thr; n.knee.value = 0; n.ratio.value = ratio; n.attack.value = attack; n.release.value = release; n.connect(to); return n;
    };
    const up = (thr: number, ratio: number): number => 0.6 * -thr * (1 - 1 / ratio); // dB that such a compressor adds by itself to what is quiet
    const high = squeeze(COMP.thr, COMP.ratio, COMP.attack, COMP.release, master), low = squeeze(BASS.thr, BASS.ratio, BASS.attack, BASS.release, vol(gain(up(COMP.thr, COMP.ratio) - up(BASS.thr, BASS.ratio) + BASS.trim), master));
    const EVEN = -3.0103; // a Q of 0.7071, which these two kinds of filter want in dB: twice through each, and the two halves add up to what went in
    const street = vol(1, filter('highpass', SPLIT, EVEN, filter('highpass', SPLIT, EVEN, filter('highshelf', PRESENCE[0], 0, high, PRESENCE[1]))));
    street.connect(filter('lowpass', SPLIT, EVEN, filter('lowpass', SPLIT, EVEN, low)));
    theEnd = vol(0, lim);
    const out = filter('highpass', 95, 0.6, street); out.connect(theEnd);
    pre = vol(gain(MIX.master), (weather = filter('lowpass', 20000, 0.5, out)));
    toStreet = street;
    fx = vol(1, pre); voice = vol(1, pre); front = vol(1, pre);
    // A street to stand in (room.ts): one room for everything. What is sent into it is one voice; what comes back is partly different in each ear.
    // It comes back in front of `pre`, so that when the street holds its breath the room does too.
    send = c.createGain(); send.channelCount = 1; send.channelCountMode = 'explicit';
    verb = c.createConvolver(); verb.normalize = false; send.connect(verb);
    back = vol(0, filter('lowpass', 5000, 0.5, pre)); tails = vol(1, back); verb.connect(tails);
    again = vol(0, send); const round = two(c.createDelay(0.5)); round.delayTime.value = 0.37; send.connect(round); round.connect(again); // a very wide street: what is sent comes round again (the moon). Round the delay only, never round the room: a room is louder than 1 somewhere
    fx.connect(vol(SEND.fx, send)); voice.connect(vol(SEND.voice, send));
    roomSlot = `room:1:${c.sampleRate}`; if (!shelf.has(roomSlot) && !asked.has(roomSlot)) { asked.add(roomSlot); soonest.unshift(roomSlot); pump(); }
    // The two plain taps that were the whole echo before. Only the end still has them.
    const far = filter('lowpass', 1500, 0.5, pre);
    echo = vol(0);
    for (const [s, v] of [[0.127, 1], [0.291, 0.3]] as const) { const n = two(c.createDelay(0.5)); n.delayTime.value = s; n.connect(vol(v, far)); echo.connect(n); }
    fx.connect(echo); voice.connect(echo);
    behind = vol(1, pre);
    const body = filter('peaking', 620, 0.8, behind, 4);
    body.connect(echo); body.connect(vol(SEND.music, send)); wall = filter('lowpass', 2100, 0.5, body); music = vol(gain(MIX.music), wall);
    room(1);
    master.gain.setTargetAtTime(on ? 1 : 0, c.currentTime, 0.02);
  }
  /** The street has arrived from the worker: two ears in one array. */
  function furnish(data: Float32Array, sr: number): void {
    if (!verb) return;
    try { const n = data.length >> 1, b = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: sr }); b.getChannelData(0).set(data.subarray(0, n)); b.getChannelData(1).set(data.subarray(n)); verb.buffer = b; } catch { /* a sound card that changed its mind: then the street is dry */ }
  }
  /** What the walls do to the sound: [how much of the top a neighbour's wall lets through, how much comes back from the street, how often it comes round again]. 0 is while he is cured. */
  type Walls = readonly [cut: number, wet: number, long?: number];
  const PLACES: readonly Walls[] = [[4000, 0], [2100, 0.08], [2600, 0.13], [3600, 0.1], [7000, 0], [6500, 0.06]]; // paper has no echo
  /** How much of the room comes back in our street. Elsewhere by the root of what the echo was there: a wetter place is a little wetter, not twice.
   *  More than this, and one small loudspeaker loses over half a LU of what two ears get (tools/audio-phone.py). */
  const ROOMY = 0.9, WIDE = 3400;
  let rooms: Walls | undefined, flip = 1, last = false, where: PlaceId | 0 = 1, opened = 0;
  /** What kind of evening it is: other walls, something in the air. */
  /** The picture has been turned over, or back: what comes from the right comes from the left. */
  function side(to: 1 | -1): void { flip = to; }
  function evening(walls?: Walls, air = 20000): void { rooms = walls; weather?.frequency.setTargetAtTime(air, ctx!.currentTime, 0.2); }
  function room(p: PlaceId | 0): void {
    if (!ctx) return;
    where = p;
    const [cut, wet, long = 0] = (p ? rooms : undefined) ?? PLACES[p]!, t = ctx.currentTime, quick = p ? 0.15 : 0.01;
    wall.frequency.setTargetAtTime(Math.min(Math.max(cut, WIDE), cut * 2 ** (opened / 3)), t, 0.15); // a third of an octave more of the top for every door he has reached, up to 5 kHz
    echo.gain.setTargetAtTime(last ? wet : 0, t, quick); back.gain.setTargetAtTime(last ? 0 : ROOMY * Math.sqrt(wet / PLACES[1]![1]), t, quick); again.gain.setTargetAtTime(last ? 0 : long, t, quick);
  }
  /** The wall in front of the neighbours opens as they get to know him: so many doors in this walk. */
  function open(doors: number): void { opened = Math.max(0, doors); room(where); }
  /** The end (home.ts) is left exactly as it was: while it plays, everything goes out through the limiter it always had, at the level it always had,
   *  with the two taps for an echo and no room. It begins and ends in silence, so nobody hears the change. */
  function ending(on: boolean): void {
    if (!ctx || on === last) return;
    last = on; const t = ctx.currentTime;
    toStreet.gain.setTargetAtTime(on ? 0 : 1, t, 0.004); theEnd.gain.setTargetAtTime(on ? gain(MIX.end - MIX.master) : 0, t, 0.004);
    room(where);
  }

  /** Everybody else holds back for a moment, so that one thing can be heard. Turning it up would only make the limiter push it down again. */
  function spotlight(seconds: number): void {
    const t = ctx!.currentTime, low = gain(MIX.spotlight);
    voice.gain.setTargetAtTime(low, t, 0.012); voice.gain.setTargetAtTime(1, t + seconds, 0.05);
    behind.gain.setTargetAtTime(low, t, 0.012); behind.gain.setTargetAtTime(1, t + seconds, 0.05);
    tails.gain.setTargetAtTime(low, t, 0.012); tails.gain.setTargetAtTime(1, t + seconds, 0.05); // and what is still ringing in the street
  }
  /** One of the four steps: for as long as it is heard, things that are being told are told more quietly. */
  function under(): void { const t = ctx!.currentTime; fx.gain.cancelScheduledValues(t); fx.gain.setTargetAtTime(0.34, t, 0.006); fx.gain.setTargetAtTime(1, t + 0.33, 0.06); } // the next step is there before they are back
  /** A new hiccup does not wait for anybody. */
  function lightsUp(): void {
    for (const g of [voice.gain, behind.gain, tails.gain]) { g.cancelScheduledValues(ctx!.currentTime); g.setTargetAtTime(1, ctx!.currentTime, 0.002); }
  }

  /** The whole street holds its breath, echo and all. At once, or it is not silence. `left` is what remains of it. */
  function freeze(on: boolean, left = 0): void { if (!ctx) return; const g = pre.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(gain(MIX.master) * (on ? left : 1), t, on ? (left ? 0.12 : 0.005) : 0.0015); }

  /** A window for one neighbour: everything that comes out of it was in the same room first, and then goes through the same hole in the same wall. */
  function bus(cut: number, low: number, bare: number) {
    const c = ctx!, all: AudioNode[] = [], keep = <N extends AudioNode>(n: N): N => { all.push(n); return n; }, vol = (v: number): GainNode => { const n = keep(c.createGain()); n.gain.value = v; return n; };
    const input = vol(1), out = vol(0), top = keep(c.createBiquadFilter()), bottom = keep(c.createBiquadFilter()), frame = keep(c.createBiquadFilter()), soft = keep(c.createBiquadFilter()), side = c.createStereoPanner ? keep(c.createStereoPanner()) : undefined;
    input.channelCount = 1; input.channelCountMode = 'explicit';
    top.type = 'lowpass'; top.frequency.value = cut; top.Q.value = 0.6; bottom.type = 'highpass'; bottom.frequency.value = low; bottom.Q.value = 0.6;
    frame.type = 'peaking'; frame.frequency.value = 520; frame.Q.value = 0.9; frame.gain.value = 3; soft.type = 'lowpass'; soft.frequency.value = 1700; soft.Q.value = 0.4;
    input.connect(top); input.connect(soft);
    for (const [s, v] of [[0.029, 0.8], [0.043, 0.7], [0.067, 0.6]] as const) { // four walls: what comes back is darker
      const wall = keep(c.createDelay(0.1)), again = vol(bare * 0.85), wet = vol(bare * v); wall.delayTime.value = s; soft.connect(wall); wall.connect(again); again.connect(wall); wall.connect(wet); wet.connect(top);
    }
    top.connect(bottom); bottom.connect(frame); frame.connect(out);
    if (side) { out.connect(side); side.connect(music); } else out.connect(music);
    return {
      in: input as AudioNode,
      place(level: number, pan: number, cutAt: number, quick = false): void { const t = c.currentTime; out.gain.setTargetAtTime(level, t, quick ? 0.035 : 0.12); side?.pan.setTargetAtTime(pan * flip, t, 0.12); top.frequency.setTargetAtTime(cutAt, t, 0.12); },
      close(tau: number): void {
        out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(0, c.currentTime, tau);
        tidy(tau * 7, () => { for (const n of all) n.disconnect(); });
      },
    };
  }

  // ---------- playing
  const drop = (l: Live): void => { l.src.disconnect(); l.gain.disconnect(); l.pan?.disconnect(); l.far?.disconnect(); live.delete(l); };
  function play(b: AudioBuffer, p: PlayOptions): Live | undefined {
    if (!ctx) return;
    if (live.size >= MOST) { // the oldest note of the band makes room, but only for something that is not the band
      const old = p.band ? undefined : [...live].find((l) => l.band);
      if (!old) return;
      hush(old, ctx.currentTime, 0.008); live.delete(old);
    }
    const t = Math.max(ctx.currentTime, p.t ?? 0), src = ctx.createBufferSource(), vol = ctx.createGain(), peak = amp(p.db);
    src.buffer = b; src.playbackRate.value = p.rate ?? 1; if (p.bend) { src.playbackRate.setValueAtTime((p.rate ?? 1) * 2 ** (p.bend / 12), t); src.playbackRate.setTargetAtTime(p.rate ?? 1, t, 0.045); } vol.gain.value = peak; src.connect(vol);
    const l: Live = { src, gain: vol, from: t, band: !!p.band, away: !!p.away, ...(p.says ? { says: p.says } : {}) };
    let end: AudioNode = vol;
    if (p.pan && ctx.createStereoPanner) { const n = ctx.createStereoPanner(); n.pan.value = clamp(p.pan * flip, -1, 1); vol.connect(n); end = l.pan = n; }
    end.connect(p.to ?? (p.band ? music : fx));
    if (p.far) { const n = ctx.createGain(); n.gain.value = p.far; vol.connect(n); n.connect(send); l.far = n; }
    if (p.from) src.start(t, p.from); else src.start(t);
    if (p.len !== undefined) { vol.gain.setValueAtTime(peak, t + p.len); const tail = p.tail ?? 0.03; vol.gain.setTargetAtTime(0, t + p.len, tail); src.stop(t + p.len + tail * 8); }
    src.onended = () => drop(l);
    live.add(l);
    o.heard?.(named.get(b) ?? '', t, p.db, p.len ?? b.duration);
    return l;
  }
  /** Fade something that is sounding, or cancel it if it has not begun. */
  function hush(l: Live, t: number, tau: number): void {
    const g = l.gain.gain;
    if (l.from > t) { l.src.stop(0); g.cancelScheduledValues(0); g.value = 0; return; }
    g.cancelScheduledValues(t); g.setTargetAtTime(0, t, tau); l.src.stop(t + tau * 9);
  }
  function hushSong(tau: number): void { if (ctx) for (const l of live) if (l.band && !l.away) hush(l, ctx.currentTime, tau); }
  /** Hik cannot talk with his mouth shut, and nobody talks over the four steps or the hold. */
  function hushTalk(): void {
    if (!ctx) return;
    const t = ctx.currentTime;
    for (const l of live) if (l.says === 'shut') hush(l, t, 0.012); else if (l.says) { l.gain.gain.setTargetAtTime(l.gain.gain.value * 0.2, t, 0.02); delete l.says; }
    later = later.filter((l) => !l.his);
  }
  function hushAll(tau: number): void { if (!ctx) return; later = later.filter((l) => l.keep); for (const l of live) if (!l.away) hush(l, ctx.currentTime, tau); }

  /** Something that is to be heard a little later waits here, so that it can still be called off. */
  function soon(dt: number, go: () => void, his = false): void { if (ctx) later.push({ at: ctx.currentTime + dt, go, his }); }
  /** The same, for putting things away: nobody can call that off. */
  function tidy(dt: number, go: () => void): void { later.push({ at: ctx!.currentTime + dt, go, his: false, keep: true }); }
  function comeOn(): void {
    const t = ctx!.currentTime, now = later.filter((l) => l.at <= t + 0.012);
    if (!now.length) return;
    later = later.filter((l) => l.at > t + 0.012);
    for (const l of now) l.go();
  }
  function hit(n: Name, db: number, h: HitOptions = {}): void {
    if (!ctx) return;
    const { t = 0, ...rest } = h;
    if (t > 0.03) { soon(t, () => hit(n, db, rest), HIS.has(n)); return; }
    if (isVoice(n)) o.spy?.(n, ctx.currentTime);
    play(isVoice(n) ? take(version(n)) : get(version(n)), {
      db, t: ctx.currentTime + t, rate: (h.rate ?? 1) * (n === 'proper' || h.tuned ? 1 : 0.985 + 0.03 * rnd()), pan: h.pan ?? 0, band: !!h.band,
      ...(isVoice(n) ? { says: HIS.has(n) ? 'shut' : 'dip' } : {}),
    });
  }

  return {
    get ctx() { return ctx; }, get now() { return ctx?.currentTime ?? 0; }, get playing() { return live.size; }, get stock() { return [shelf.size, full] as const; },
    get master() { return master; }, get voice() { return voice; }, get music() { return music; }, get behind() { return behind; }, get clear() { return clear; }, get front() { return front; },
    build, room, evening, side, ending, open, bus, freeze, spotlight, under, keep, lightsUp, version, play, heard: (slot: string, at: number, seconds: number): void => o.heard?.(slot, at, 0, seconds), hit, soon, comeOn, hush, hushSong, hushTalk, hushAll, want, ready: (slot: string): boolean => shelf.has(slot), wantKit, get, take, bakeOne,
  };
}
