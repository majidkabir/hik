// Hik's ears. The idea: there is one song, everybody has a part of it, and nobody ever gets to the last note.
// docs/SOUND.md explains. song.ts has the notes, hic.ts the hiccup, voices.ts everyone who can speak, mix.ts every level.
import type { GagId, GameAudio, GameEvent, GameView, HikMode, ObstacleId, PickupId, PlaceId } from '../contract';
import { createBand, type Out } from './band';
import { createDesk, type AudioOptions, type HitOptions } from './desk';
import { atDoor, centsFor, createDoor, recording } from './door';
import { clamp, rnd } from './dsp';
import { GAGS, type Cue as Rung } from './gags';
import type { How } from './hic';
import { createHum } from './hum';
import { gain, HIC_BY_PLACE, MIX, STEP_BY_PLACE } from './mix';
import type { Inst, Name } from './sounds';
import { BELLS, climb, ENDING } from './song';
import { createTalk } from './talk';

const WALKING: ReadonlySet<HikMode> = new Set(['walk', 'air', 'visit']);

/** What it sounds like to walk into each thing. */
const INTO: Record<ObstacleId, Rung[]> = {
  kerb: [[0, 'curb'], [0.02, 'scuff', -3]], bin: [[0, 'bin', 2]], lamp: [[0, 'gong', 2]], washing: [[0, 'cloth', 2], [0.12, 'cloth']],
  bikes: [[0, 'clatter', 1], [0.11, 'clatter', -1], [0.2, 'clatter', -3, 1.2]], hammock: [[0, 'cloth']], undrawn: [[0, 'tear', 1]],
  cone: [[0, 'tock', 1], [0.09, 'tock', -3, 1.2]], barrier: [[0, 'plank', 1], [0.1, 'plank', -3, 0.85], [0.2, 'relay', -6]],
  crossout: [[0, 'stroke', 1], [0.08, 'stroke', 0, 1.3], [0.17, 'strokelet']], ducks: [[0.05, 'quack'], [0.5, 'quack', -4, 1.1], [0.62, 'peep', -5]],
  jogger: [[0, 'tomp'], [0.32, 'morning']],
};
/** The four ways a run ends. He is always sorry about it. */
const ENDS: Record<'trip' | 'bonk' | 'woken' | 'out', Rung[]> = {
  trip: [[0.05, 'oof', -1], [0.17, 'curb', -6, 0.7], [0.3, 'tomp', -1], [0.42, 'tock', -9, 1.2], [0.72, 'sorry', -3]],
  bonk: [[0, 'tock', -1, 0.8], [0.07, 'pop', -2, 0.6], [0.4, 'inhat', -4], [0.85, 'tomp', -4], [1.05, 'sorry', -5, 0.96]],
  woken: [[0.12, 'preben', -1], [1.15, 'sorry', -5], [1.3, 'shake', -4]],
  out: [[0.06, 'waaah', -2], [0.98, 'psock', -7], [1.12, 'psock', -7, 1.1], [1.4, 'tock', -3], [1.6, 'sorry', -11, 0.9]],
};
/** The notes each place needs, so that they can be made before he gets there. */
const NOTES: Record<PlaceId, [Inst, number, number][]> = {
  1: [['hum', 63, 78], ['reed', 57, 81], ['bom', 45, 54]], 2: [['bom', 51, 63], ['hum', 57, 75], ['whistle', 69, 87]],
  3: [['cone', 57, 81], ['granny', 45, 54]], 4: [['hik', 63, 75], ['hum', 60, 81]], 5: [['whistle', 75, 87], ['milk', 57, 66], ['bom', 45, 54], ['hik', 63, 75]],
};
const TOGETHER: [Inst, number, number][] = [['still', 54, 66], ['house', 51, 75], ['reed', 57, 66], ['bom', 45, 51], ['hum', 69, 75], ['hik', 63, 75]];
const STREET: Name[] = ['shoe', 'sock', 'land', 'oof', 'tk', 'gasp', 'whoosh', 'curb', 'latch', 'keys', 'tock', 'scuff', 'circle', 'tomp', 'sway', 'lamp', 'bin',
  'pshoe', 'psock', 'stroke', 'strokelet', 'pen', 'relay', 'plank', 'bottle', 'chirp', 'hop', 'pop', 'flutter', 'lean'];
/** What may be heard of a thing, ordered when it comes alive, well before he gets there. */
const THINGS: Record<ObstacleId, Name[]> = {
  kerb: ['curb', 'scuff', 'sorryWood'], bin: ['bin', 'sorryBin', 'tock', 'flutter'], lamp: ['lamp', 'gong', 'tock', 'pop', 'inhat', 'sorryLamp'],
  washing: ['cloth', 'pop', 'inhat', 'sorryWood'], bikes: ['clatter', 'sorryIron'], hammock: ['cloth', 'presleep', 'preben', 'shake', 'mmYes'],
  undrawn: ['tear', 'waaah', 'psock', 'paper'], cone: ['squeak', 'cones', 'tock', 'flutter', 'sorryBin'], barrier: ['plank', 'relay', 'tock', 'sorryWood'],
  crossout: ['stroke', 'strokelet'], ducks: ['quack', 'peep', 'tock'], jogger: ['morning', 'tomp', 'flutter'],
};
const SNACKS: Record<PickupId, Name[]> = {
  water: ['glug'], boo: ['cloth', 'boo', 'proper', 'cshoe', 'gasp'], sandwich: ['sash', 'paper', 'splat', 'mmYes', 'mmHm', 'pop'],
};
const TALKING: Name[] = ['sorry', 'grunt', 'mumble', 'proud', 'ohq', 'hHmm', 'hWorry', 'cones', 'presleep', 'preben', 'morning', 'proper', 'hiksnore'];
/** The hiccups that lie ready. Each is used once. */
const SIZES = [0.1, 0.3, 0.5, 0.7, 0.85, 1];
const HICS = ['own:0', ...SIZES.map((s) => `let:${s}`), 'slip:0.35', 'after:0', 'house:0', 'house:itself', 'cone:0'];

export function createAudio(opts: AudioOptions = {}): GameAudio {
  const desk = createDesk(opts), { hit } = desk;
  let on = true, away = false, touched = false, view: GameView | undefined;

  const out: Out = {
    note(inst, midi, t, len, db, pan = 0) {
      const [slot, rate0] = recording(inst, midi), b = desk.get(inst === 'bla' ? `${slot}#${Math.floor(rnd() * 3)}` : slot), rate = rate0 * 2 ** ((band.lean * 0.7) / 12);
      desk.play(b, { t, db, rate, pan, len, band: true, ...(inst === 'hik' ? { says: 'shut' as const } : {}) });
      // One eye shut: everybody has a double, a little late, on the other side. Hold, and it goes.
      if (view?.tricks.includes('oneEye') && !view.hik.holding) desk.play(b, { t: t + 0.115, db: db - 3.5, rate: rate * 1.006, pan: pan > 0 ? -0.7 : 0.7, len, band: true });
    },
    hit(n, t, db, rate = 1, pan = 0) {
      const dt = t - desk.now, play = (): void => hit(n, db, { rate, pan, band: true, t: Math.max(0, t - desk.now) });
      if (dt > 0.03) desk.soon(dt - 0.02, () => { if (band.playing) play(); }); else play();
    },
  };
  const band = createBand(out), hum = createHum(desk, () => band.chord()), door = createDoor(desk, band), talk = createTalk(desk);

  // ---------- everything is made ahead of time, the street first
  for (const s of HICS) desk.want(`hic:${s}`);
  let ready: PlaceId | 0 = 0, gagReady = '', nightReady = 1, said = false, carries = false, chalked = false;
  const met = new Set<number>();
  const wantNotes = (list: [Inst, number, number][]): void => { for (const [i, a, z] of list) for (let m = a; m <= z; m += 3) desk.want(`inst:${i}:${m}`); };
  function prepare(v: GameView): void {
    if (ready !== v.place) {
      const first = !ready; ready = v.place;
      if (first) { desk.want('leak'); for (const m of [72, 74, 76, 78]) desk.want(`cluck:${m}`); }
      wantNotes(NOTES[v.place]);
      if (first) { wantNotes(TOGETHER); desk.wantKit(STREET); desk.wantKit(TALKING, 4); for (const m of BELLS) desk.want(`bell:${m}`); }
      wantNotes(NOTES[((v.place % 5) + 1) as PlaceId]);
    }
    for (const q of v.obstacles) if (!met.has(q.key)) { met.add(q.key); desk.wantKit(THINGS[q.id], 3); }
    for (const q of v.pickups) if (!met.has(q.key)) { met.add(q.key); desk.wantKit(SNACKS[q.id], 3); }
    if (met.size > 400) met.clear();
    const words = v.tricks.includes('words') || v.obstacles.some((q) => q.word);
    if (words && !said) for (const m of ['57', '63']) for (let i = 0; i < 3; i++) desk.want(`inst:bla:${m}#${i}`);
    said = words;
    if (v.night > 1 && nightReady === 1) desk.wantKit(['snore']); nightReady = v.night;
    if (v.hik.sandwich && !carries) desk.wantKit(SNACKS.sandwich); carries = v.hik.sandwich;
    const line = v.texts.some((q) => q.style === 'record'); if (line && !chalked) desk.wantKit(['chalk', 'hey']); chalked = line;
    if (v.house?.gag && v.house.phase === 'approach' && v.house.p < 0.1) desk.wantKit(['sash', 'paper', 'splat', 'mmYes'], 2); // there may be a sandwich
    const g = v.house && v.house.phase !== 'done' && v.house.phase !== 'tag' ? v.house.gag : '';
    if (g && g !== gagReady) { gagReady = g; desk.wantKit(GAGS[g].cues.map((c) => c[1]), 2); }
  }

  // ---------- events
  let foot = 0, lastHic = -1, cured = false, restarted = true, result = 0, story = 0;
  const climbs = (list: readonly Rung[], db: number): void => { for (const [t, n, d = 0, rate = 1] of list) hit(n, db + d, { t, rate }); };
  /** Makes room in the music for something that is being told. */
  function dim(db: number, seconds: number): void { story = Math.max(story, desk.now + seconds); desk.music.gain.setTargetAtTime(gain(db), desk.now, 0.05); }
  const ring = (i: number, db: number): void => { desk.play(desk.get(`bell:${BELLS[clamp(i, 0, 5)]}`), { db, pan: (i - 2.5) * 0.14, rate: 0.998 + 0.004 * rnd() }); };

  function step(pitch: number): void {
    foot ^= 1; band.step(desk.now);
    if (cured) { hit('cshoe', MIX.step + 3); return; }
    const shoe: Name = band.place === 4 ? (foot ? 'pshoe' : 'psock') : foot ? 'shoe' : 'sock';
    hit(shoe, MIX.step + STEP_BY_PLACE[band.place] + (foot ? 1.5 : -1) + pitch * 3, { pan: foot ? 0.08 : -0.08 });
    if (pitch > 0.05) { talk.hush(); desk.play(desk.get(`cluck:${climb(pitch)}`), { db: MIX.count + (pitch - 1) * 5 }); }
    // Bicycles that are lying down ring once more as he walks across them.
    const x = view?.hik.x ?? 0, o = view?.obstacles.find((b) => b.id === 'bikes' && b.fallen && x > b.x && x < b.x + b.w);
    if (o) ring(Math.floor(((x - o.x) / o.w) * 6), MIX.bells - 9);
  }

  function hic(how: How, power: number, itself: boolean): void {
    const p = clamp(power, 0, 1), his = how !== 'cone';
    if (his) {
      if (desk.now - lastHic < 0.05) return; // nobody can hiccup twice at once
      lastHic = desk.now; desk.lightsUp(); hum.stop(); talk.hush(); talk.tookOff(view); door.letGo(); band.stop(); desk.hushBand(0.012);
    }
    const size = how === 'let' ? SIZES.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a)) : how === 'slip' ? 0.35 : itself ? 'itself' : 0;
    desk.play(desk.take(`hic:${how}:${size}`), { db: MIX.hic[how] + HIC_BY_PLACE[band.place] + (how === 'let' ? (p - 1) * 3 : 0), to: desk.voice });
    if (!his || cured) return;
    // Somebody in the band draws breath. Then nobody plays until he is down again.
    if (band.place !== 4 && rnd() < 0.7) hit('gasp', -38, { t: 0.16 + 0.1 * rnd(), rate: 0.9 + 0.3 * rnd(), pan: rnd() - 0.5 });
    if (p > 0.5 && how !== 'house') { hit('whoosh', -37, { t: 0.12, rate: 1.15 - 0.3 * p }); hit('sway', -36, { t: 0.5, rate: 0.9 + 0.3 * rnd(), pan: -0.2 }); } // the word he said is left hanging
  }

  function land(power: number): void {
    const p = clamp(power, 0, 1);
    hit('land', MIX.land + 5 * p, { rate: 1.1 - 0.2 * p }); foot = 1;
    if (p > 0.5 && !story && rnd() < 0.6) hit('oof', MIX.land - 2 + 3 * p, { t: 0.03, rate: 0.95 + 0.2 * rnd() });
    if (cured) return;
    band.sings = talk.since > 18 && rnd() < 0.7;
    band.start(desk.now, restarted); restarted = false;
    if (result) { // the number is on the pavement now: the house on her note, and him on his
      dim(MIX.underMeasure, 2.2);
      desk.play(desk.get(`two:${result}`), { db: MIX.measure, t: desk.now + 0.06, to: desk.voice, says: 'dip' }); result = 0;
    } else talk.landed(view, p, band.sings);
  }

  function fall(kind: keyof typeof ENDS, thing: ObstacleId): void {
    hum.stop(); band.stop(); desk.hushBand(0.16, 0.55);
    climbs(INTO[thing], MIX.fall - 1); climbs(ENDS[kind], MIX.fall);
    hit('circle', MIX.pencil, { t: 0.03, pan: 0.15 });
    if (rnd() < 0.5) hit('hWorry', MIX.homeTalk - 5, { t: 2.1, pan: 0.5 }); // somewhere, she heard that
  }

  /** The gag, with the light on the one noise that is the joke. If he hiccups again meanwhile, the light goes out. */
  function tell(id: GagId): void {
    const { cues, joke } = GAGS[id], at = lastHic;
    climbs(cues, MIX.story);
    desk.soon(cues[joke]![0] - 0.02, () => { if (lastHic === at && !hum.on) desk.spotlight(0.32); });
  }

  function cure(yes: boolean): void {
    cured = yes;
    if (!yes) { desk.room(band.place); hit('gasp', -30); return; }
    hum.stop(); band.stop(); desk.hushBand(0.012); desk.room(0); hit('proper', MIX.talk, { t: 1.05 });
  }

  const TRICK = { oneEye: 'pop', dejaVu: 'relay', catching: 'tock', words: 'pen', lean: 'lean' } as const;
  function one(e: GameEvent, all: GameEvent[]): void {
    const T = MIX.thing, a = (t: number, more: HitOptions = {}): HitOptions => ({ t, ...more });
    switch (e.type) {
      case 'step': step(clamp(e.pitch, 0, 1)); break;
      case 'holdStart': break; // frame() follows hik.holding, so the hum cannot get stuck
      case 'full': hit('tock', T - 9, { rate: 1.6 }); hit('tock', T - 12, a(0.06, { rate: 1.75 })); break; // the hat lifts
      case 'hic': hic(e.how, e.power, e.how === 'house' && all.some((x) => x.type === 'gag' && x.id === 'houseHasIt')); break;
      case 'land': land(e.power); break;
      case 'near': hit('whoosh', T - 5); hit('gasp', T - 4, a(0.09, { rate: 1.5 })); break;
      case 'hat': hit('tock', T); hit('flutter', T - 3, a(0.05)); break;
      case 'stumble': hit('curb', T - 3); hit('scuff', T - 4, a(0.03)); break;
      case 'bikeFall': hit('clatter', T - 5 - e.i * 0.5, a(0.03, { rate: 0.92 + e.i * 0.04, pan: (e.i - 2.5) * 0.12 })); ring(e.i, MIX.bells); break;
      case 'coneCaught': hit('squeak', T, { pan: 0.3 }); break;
      case 'lampBend': hit('lamp', T - 1, { pan: 0.25 }); break;
      case 'joggerHi': hit('morning', T + 2, { pan: 0.3 }); break;
      case 'ducks':
        hit('quack', T - 1, { pan: 0.2 }); hit('tock', T - 9, a(0.62, { rate: 1.9, pan: 0.5 }));
        for (let i = 0; i < 4; i++) hit('peep', T - 4 - i, a(0.2 + i * 0.11, { rate: 0.94 + i * 0.07, pan: 0.2 + i * 0.08 }));
        break;
      case 'pickup':
        if (e.id === 'water') hit('glug', T + 2);
        else if (e.id === 'sandwich') climbs([[0, 'sash', -1], [0.3, 'paper'], [0.42, 'splat', -6, 1.3], [0.6, 'mmYes', 1]], T);
        else { hit('cloth', T); hit('boo', T + 1, a(0.03)); cure(true); }
        break;
      case 'cureEnd': cure(false); break;
      case 'sandwichUsed': climbs([[0, 'splat', 4], [0.12, 'mmHm', 1], [0.22, 'pop', 3, 0.8]], T); break;
      case 'gate': climbs([[0, 'latch'], [0.55, 'keys', -4]], T); break;
      case 'gag': if (e.phase === 'turn') { dim(MIX.underStory, 2.7); tell(e.id); } break; // scored from the hiccup on, the tag included
      case 'measure': result = centsFor(e.cm); desk.want(`two:${result}`); break; // heard when he lands
      case 'fall': fall(e.kind, e.by); break;
      case 'restart':
        hum.stop(); band.stop(); desk.hushAll(0.02); talk.restart(); band.due = undefined; restarted = true; cured = false; result = 0; desk.room(band.place);
        hit('whoosh', T - 4, { rate: 0.8 }); hit('gasp', -33, a(0.12)); break;
      case 'place': break; // the band changes hands at the next beat, see frame()
      case 'trick': if (e.on) hit(TRICK[e.id], T - 6); break;
      case 'record': hit('chalk', T); hit('hey', T, a(0.12)); break;
      default: { const nothing: never = e; void nothing; } // a new event has to be given a sound, or a reason
    }
  }

  // ---------- each frame
  let stride = 0, last = 0, hat = 0, gruntAt = -9, hopPhase = 0, hops = 0, snoreAt = 0, snores = 0, sung = false, found = 0;

  function behind(dt: number): void { // a note to a hop: she hums the end of his song, in tune, behind the roofs
    const old = hopPhase; hopPhase = (hopPhase + dt / 0.46) % 1;
    if (hopPhase >= old) return;
    hit('hop', MIX.thing - 9, { rate: 0.95 + 0.1 * rnd(), pan: 0.35 });
    const tune = ENDING.filter(([x]) => x >= 0), n = tune[hops++ % tune.length]!;
    out.note('house', n[1] - 12, desk.now, 0.4, MIX.homeTalk, 0.4);
  }

  /** He snores a few times. She comes hopping in, stands over him and sings it to him, up to the note before the last. */
  function asleep(v: GameView): void {
    const t = desk.now, p = v.house?.phase === 'waiting' ? v.house.p : 0;
    if (!snoreAt) { snoreAt = t + 0.4; snores = 0; found = 0; sung = false; }
    if (t > snoreAt && snores < 9) { hit('hiksnore', MIX.asleep + 1); snoreAt = t + 3.1; snores++; }
    const at = Math.floor(p * 5 + 1e-6);
    if (at > found) { found = at; hit('hop', MIX.thing - 8 + at * 1.5, { pan: -0.6 + at * 0.1, rate: 0.95 + 0.1 * rnd() }); }
    if (p >= 1 && !sung) { sung = true; band.lullaby(t + 0.7); }
  }

  function frame(v: GameView): void {
    if (on && !away) { prepare(v); desk.bakeOne(); }
    const was = view; view = v;
    if (!running()) return;
    const t = desk.now, h = v.hik, free = WALKING.has(h.mode), dt = t - last;
    desk.comeOn();
    // Feet are the clock.
    const ds = h.stride - stride;
    if ((h.mode === 'walk' || h.mode === 'visit') && was?.hik.mode === h.mode && ds > 0 && ds < 3 && dt > 0.001 && dt < 0.1)
      band.stepTime += (clamp((Math.PI * dt) / ds, 0.11, 0.7) - band.stepTime) * 0.12;
    stride = h.stride; last = t;
    band.night = v.night; band.tricks = v.tricks; band.held = h.holding ? Math.max(h.hold, 0.001) : 0; band.lean = v.tricks.includes('lean') ? h.slope : 0;
    if (band.place !== v.place) { band.place = v.place; if (!cured) desk.room(v.place); }
    if (story && t > story) { story = 0; desk.music.gain.setTargetAtTime(gain(MIX.music), t, 0.3); }

    // He may pick up the sheet in mid-air, so being cured lasts until we are told, or until he plainly is not.
    if (h.mode === 'cured' && !cured) cure(true); else if (cured && h.mode === 'walk' && was?.hik.mode === 'walk') cure(false);
    // If nobody told us he landed (a first frame, a resumed game), begin anyway once he is walking.
    if (h.mode === 'walk' && !cured && !band.playing && h.sinceHic > 0.05 && was?.hik.mode === 'walk') { band.start(t, restarted); restarted = false; }
    if (!free && band.playing) { band.stop(); desk.hushBand(0.1, 0.7); }
    if (free) door.together(v, dt); else band.due = undefined;
    band.run(t);

    if (h.holding && free) {
      if (!hum.on) { talk.hush(); hum.start(v); if (atDoor(v) === undefined && talk.grunts(v)) gruntAt = t; }
      if (t - gruntAt > 0.07) hum.move(v);
    } else hum.stop();
    if (free && !cured) talk.frame(v);
    if (v.house?.phase !== 'behind') hops = 0; else if (free) behind(dt);
    door.lamp(v, free);
    if (hat > 0 && h.hatOff === 0 && free) hit('tock', MIX.thing - 1, { rate: 0.9 });
    hat = h.hatOff;
    if (h.mode === 'asleep') asleep(v); else if (snoreAt) { if (sung) desk.hushBand(0.05); snoreAt = 0; }
  }

  // ---------- on, off, away
  const real = (): AudioContext | undefined => (opts.ctx ? undefined : (desk.ctx as AudioContext | undefined));
  const running = (): boolean => !!desk.ctx && on && !away && (!!opts.ctx || desk.ctx.state === 'running');
  /** Safe to call at any time. A phone may refuse; then the next touch tries again. */
  function wake(): void {
    if (!on || away || !touched) return;
    if (!desk.ctx) {
      const C = opts.ctx ? undefined : globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!opts.ctx && !C) return;
      try { desk.build(opts.ctx ?? new C!({ latencyHint: 'interactive' }), on); } catch { return; }
      const c = real(); // a call or Siri stops the sound without hiding the page; come back when it lets go
      if (c) c.onstatechange = () => { if (c.state !== 'running') setTimeout(wake, 250); };
    }
    const c = real();
    if (c && c.state !== 'running') c.resume().catch(() => {});
  }
  const rest = (): void => { real()?.suspend().catch(() => {}); };
  const quiet = (): void => { hum.stop(); band.stop(); desk.hushAll(0.01); };
  return {
    unlock() { touched = true; wake(); }, // with the sound off there is nothing to build
    setOn(v) {
      on = v;
      if (v) wake();
      if (!desk.ctx) return;
      desk.master.gain.setTargetAtTime(v ? 1 : 0, desk.now, 0.015);
      if (!v) { quiet(); setTimeout(() => { if (!on) rest(); }, 200); }
    },
    suspend() { away = true; quiet(); rest(); },
    resume() { away = false; wake(); },
    events(list) { if (running()) for (const e of list) one(e, list); },
    frame,
  };
}
