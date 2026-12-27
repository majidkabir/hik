// The further things, by id: how to draw each, and states to look at (further.html shows them all).
import type { Base, Ctx } from './kit';
import * as mattress from './mattress';
import * as football from './football';
import * as puddle from './puddle';
import * as cyclist from './cyclist';
import * as yawn from './yawn';
import * as hose from './hose';
import * as parrot from './parrot';
import * as cement from './cement';
import * as newspaper from './newspaper';
import * as gate from './gate';
import * as pram from './pram';
import * as trolley from './trolley';
import * as crossing from './crossing';
import * as seesaw from './seesaw';
import * as flowers from './flowers';
import * as sofa from './sofa';
import * as lead from './lead';
import * as watchman from './watchman';
import * as squeak from './squeak';
import * as mower from './mower';
import * as letterbox from './letterbox';
import * as leaves from './leaves';
import * as kite from './kite';
import * as cure from './cure';
import * as trampoline from './trampoline';
import * as alarm from './alarm';
import * as boom from './boom';
import * as beachball from './beachball';
import * as underpass from './underpass';
import * as bags from './bags';
import * as scaffold from './scaffold';
import * as balloons from './balloons';
import * as duckling from './duckling';
import * as bucket from './bucket';
import * as blower from './blower';
import * as stairs from './stairs';
import * as photo from './photo';
import * as geese from './geese';
import * as scooters from './scooters';
import * as paperboy from './paperboy';
import * as steam from './steam';
import * as swing from './swing';
import * as garage from './garage';
import * as gnomes from './gnomes';
import * as otherhik from './otherhik';
import * as fog from './fog';
import * as bus from './bus';
import * as drone from './drone';
import * as bubble from './bubble';
import * as band from './band';
import * as castle from './castle';
import * as carpet from './carpet';
import * as feather from './feather';
import * as plank from './plank';
import * as revolving from './revolving';
import * as fountain from './fountain';
import * as springs from './springs';
import * as walkway from './walkway';
import * as wedding from './wedding';
import * as crystal from './crystal';
import * as sweeper from './sweeper';
import * as drawbridge from './drawbridge';
import * as snail from './snail';
import * as torch from './torch';
import * as yesterday from './yesterday';
import * as moles from './moles';
import * as drum from './drum';
import * as wind from './wind';
import * as roofs from './roofs';
import * as followers from './followers';
import * as icecream from './icecream';
import * as skates from './skates';
import * as film from './film';
import * as marathon from './marathon';
import * as arcade from './arcade';
import * as zebra from './zebra';
import * as neon from './neon';
import * as musician from './musician';
import * as gum from './gum';
import * as owl from './owl';
import * as cold from './cold';
import * as scarecrow from './scarecrow';
import * as queue from './queue';
import * as statue from './statue';
import * as lampsabed from './lampsabed';
import * as moon from './moon';
import * as hand from './hand';
import * as eraser from './eraser';
import * as desk from './desk';
import * as everything from './everything';
import * as preben from './preben';
import * as joggerwalks from './joggerwalks';
import * as house from './house';
import { cone, jogger } from '../things';
import type { ObstacleView } from '../../contract';
import { start } from './kit';

export interface Demo<S extends Base> { name: string; s: S; w?: number; x?: number; up?: number; key?: boolean } // key: one of the two or three states shown at phone size. up: metres of air it needs above the pavement (2.2). w: metres of street it needs to the right of its origin (2.4), x: metres of room to the left (0.5)
export interface Thing { draw: (ctx: Ctx, s: Base) => void; demos: Demo<Base>[] }
const thing = <S extends Base>(draw: (ctx: Ctx, s: S) => void, demos: Demo<S>[]): Thing => ({ draw: draw as (ctx: Ctx, s: Base) => void, demos });

export const THINGS: Record<string, Thing> = {
  mattress: thing(mattress.draw, [{ name: 'asleep', s: { t: 0.7 }, key: true }, { name: 'he lies in it', s: { t: 0.7, dent: 1, dentX: 0.9 } }, { name: 'squash 0.95', s: { t: 0.7, squash: 0.95 }, key: true }, { name: 'squash 0.7', s: { t: 0.7, squash: 0.7 } }, { name: 'squash 0.3', s: { t: 0.7, squash: 0.3 } }]),
  football: thing(football.draw, [{ name: 'rolls it', s: { t: 0.7 }, w: 1.2 }, { name: 'tell: wind 1', s: { t: 0.7, wind: 1 }, w: 1.2, key: true }, { name: 'kicked', s: { t: 0.7, wind: -1, ball: { x: -1.2, y: 1.35 }, spin: 1 }, x: 1.9, w: 1.2, key: true }, { name: 'headed: cheer', s: { t: 0.74, wind: 0, mood: 'cheer', ball: { x: -0.5, y: 1.9 }, back: true, spin: 2 }, x: 1.5, w: 1.2 }, { name: 'past: aw', s: { t: 0.7, mood: 'aw', ball: { x: -1.6, y: 0.4 }, spin: 3 }, x: 2.1, w: 1.2 }]),
  puddle: thing(puddle.draw, [{ name: 'idle', s: { t: 0.7 }, w: 1.7, key: true }, { name: 'wink', s: { t: 0.55 }, w: 1.7 }, { name: 'splash 0.8', s: { t: 0.7, splash: 0.8 }, w: 1.7 }, { name: 'splash 0.4, slide', s: { t: 0.7, splash: 0.4, slide: 0.6 }, w: 3.1, key: true }, { name: 'slid', s: { t: 0.7, slide: 1 }, w: 3.1 }]),
  cyclist: thing(cyclist.draw, [{ name: 'rides', s: { t: 0.7 } }, { name: 'tell: bell', s: { t: 0.72, bell: 1 }, key: true }, { name: 'passes, waves', s: { t: 0.8, wave: 1 } }, { name: 'he jumped: wobble', s: { t: 0.77, wobble: 1 }, key: true }, { name: 'night lamp', s: { t: 0.9, lamp: true, bell: 0.6 }, w: 2.6 }]),
  yawn: thing(yawn.draw, [{ name: 'sleepy', s: { t: 0.2 }, w: 1 }, { name: 'nods off', s: { t: 1.7 }, w: 1 }, { name: 'tell: breath in', s: { t: 0.7, yawn: 0.25 }, w: 1, key: true }, { name: 'the yawn', s: { t: 0.7, yawn: 0.6, caught: 0.5, reach: 1.6 }, x: 2, w: 1, key: true }, { name: 'shuts', s: { t: 0.7, yawn: 0.95, caught: 1, reach: 1.6 }, x: 2, w: 1 }]),
  hose: thing(hose.draw, [{ name: 'flat', s: { t: 0.7 }, w: 3, key: true }, { name: 'tell: twitch', s: { t: 0.7, twitch: 1 }, w: 3, key: true }, { name: 'tight 0.5', s: { t: 0.7, twitch: 1, tight: 0.5 }, w: 3 }, { name: 'tight', s: { t: 0.72, tight: 1 }, w: 3, key: true }]),
  parrot: thing(parrot.draw, [{ name: 'quiet', s: { t: 0.7 }, w: 1.4, up: 3.1 }, { name: 'says it', s: { t: 0.72, says: 'Morning!', speak: 0.4 }, x: 2.4, w: 1.4, up: 3.1, key: true }, { name: 'pleased', s: { t: 0.7, says: 'Morning!', speak: 0.9 }, w: 1.4, up: 3.1 }]),
  cement: thing(cement.draw, [{ name: 'fresh', s: { t: 0.7 }, w: 2.3, key: true }, { name: 'blup', s: { t: 1.5 }, w: 2.3 }, { name: 'he wades', s: { t: 0.7, prints: [0.5, 0.85], wade: 1.2 }, w: 2.3 }, { name: 'next walk: prints', s: { t: 0.7, prints: [0.5, 0.85, 1.2, 1.55, 0.3, 1.05] }, w: 2.3, key: true }]),
  newspaper: thing(newspaper.draw, [{ name: 'fly', s: { t: 0.7 }, x: 0.6, w: 1.4, key: true }, { name: 'fly, wings down', s: { t: 0.84 }, x: 0.6, w: 1.4 }, { name: 'on his face', s: { t: 0.7, mode: 'face' }, x: 0.6, w: 0.7, key: true }, { name: 'blow 1', s: { t: 0.7, mode: 'face', blow: 1 }, x: 0.6, w: 0.7 }, { name: 'off 0.4', s: { t: 0.7, mode: 'off', off: 0.4 }, x: 1.8, w: 0.5 }]),
  gate: thing(gate.draw, [{ name: 'shut, listening', s: { t: 0.7 }, x: 0.9, w: 1.5, up: 2.9, key: true }, { name: 'hears', s: { t: 0.7, hear: 0.5 }, x: 1.5, w: 1.5, up: 2.9, key: true }, { name: 'too small', s: { t: 0.7, deaf: 1 }, x: 0.9, w: 1.5, up: 2.9 }, { name: 'open 0.5', s: { t: 0.7, open: 0.5 }, x: 0.9, w: 1.5, up: 2.9 }, { name: 'open', s: { t: 0.7, open: 1 }, x: 0.9, w: 1.5, up: 2.9, key: true }]),
  pram: thing(pram.draw, [{ name: 'asleep', s: { t: 0.7 }, w: 1.4, key: true }, { name: 'stirs', s: { t: 0.7, stir: 1 }, w: 1.4 }, { name: 'awake 0.5', s: { t: 0.7, awake: 0.5 }, x: 0.8, w: 1.4 }, { name: 'awake', s: { t: 0.72, awake: 1 }, x: 0.8, w: 1.4, key: true }]),
  trolley: thing(trolley.draw, [{ name: 'left there', s: { t: 0.7 }, w: 1.3, key: true }, { name: 'bad wheel', s: { t: 1.35 }, w: 1.3 }, { name: 'rolls', s: { t: 0.7, ride: true, roll: 2 }, x: 1, w: 1.3, key: true }, { name: 'tip 0.6', s: { t: 0.7, tip: 0.6 }, w: 1.6 }, { name: 'tip 1', s: { t: 0.7, tip: 1 }, w: 1.6 }]),
  crossing: thing(crossing.draw, [{ name: 'green', s: { t: 0.7 }, w: 2.4, up: 2.8, key: true }, { name: 'tell: flashes', s: { t: 0.74, change: 0.5 }, w: 2.4, up: 2.8 }, { name: 'red, lamps', s: { t: 0.7, light: 'red', car: 0.2 }, w: 2.4, up: 2.8, key: true }, { name: 'red, car out', s: { t: 0.7, light: 'red', car: 1 }, w: 2.4, up: 2.8, key: true }]),
  seesaw: thing(withLoad, [{ name: 'waits, a cone on it', s: { t: 0.7, tilt: 1 }, w: 2.8, key: true }, { name: 'going over', s: { t: 0.7, tilt: 0, fling: 0.3 }, w: 2.8 }, { name: 'landed: flung', s: { t: 0.7, tilt: -1, fling: 0.6 }, w: 2.8, key: true }]),
  flowers: thing(flowers.draw, [{ name: 'sway', s: { t: 0.7 }, w: 1.9, key: true }, { name: 'tell: lean and shake', s: { t: 0.72, puff: 0.25 }, x: 1.9, w: 1.9, key: true }, { name: 'the cloud', s: { t: 0.7, puff: 0.7 }, x: 1.9, w: 1.9 }, { name: 'blown 0.8', s: { t: 0.7, blown: 0.8 }, w: 2.6, key: true }]),
  sofa: thing(sofa.draw, [{ name: 'they carry it', s: { t: 0.7 }, w: 2.9, key: true }, { name: 'a step on', s: { t: 0.92 }, w: 2.9 }, { name: 'he landed: load 0.5', s: { t: 0.7, load: 0.5 }, w: 2.9 }, { name: 'carried: load 1', s: { t: 0.75, load: 1 }, w: 2.9, key: true }]),
  lead: thing(withJogger, [{ name: 'slack', s: { t: 0.7 }, w: 2.5, key: true }, { name: 'tug', s: { t: 0.75, tug: 1 }, w: 2.5, key: true }, { name: 'he went over: glad', s: { t: 0.72, glad: 1 }, w: 2.5 }]),
  watchman: thing(watchman.draw, [{ name: 'asleep', s: { t: 0.7 }, w: 2.3, key: true }, { name: 'tell: wakes', s: { t: 0.7, wake: 1 }, w: 2.3 }, { name: 'lift 0.5', s: { t: 0.7, wake: 1, lift: 0.5 }, w: 2.3 }, { name: 'lifted: duck', s: { t: 0.72, lift: 1 }, w: 2.3, key: true }]),
  squeak: thing(squeak.draw, [{ name: 'the parcel', s: { t: 0.2 }, w: 0.9, key: true }, { name: 'it squeaks', s: { t: 0.6 }, w: 0.9 }, { name: 'open 0.5', s: { t: 0.7, open: 0.5 }, w: 0.9 }, { name: 'open', s: { t: 0.7, open: 1 }, w: 0.9, key: true }, { name: 'worn', s: { t: 0.7, worn: true }, w: 0.6 }, { name: 'worn, squeak', s: { t: 0.7, worn: true, squeak: 0.5 }, w: 0.6, key: true }]),
  mower: thing(mower.draw, [{ name: 'on the grass', s: { t: 0.7 }, w: 1.3, key: true }, { name: 'tell: blink', s: { t: 0.7, blink: 1 }, w: 1.3, key: true }, { name: 'out 0.5', s: { t: 0.7, out: 0.5, blink: 1 }, w: 1.3 }, { name: 'on the pavement', s: { t: 0.7, out: 1 }, w: 1.3, key: true }, { name: 'back in', s: { t: 0.7, out: 0.6, back: true }, w: 1.3 }]),
  letterbox: thing(letterbox.draw, [{ name: 'watches his hat', s: { t: 0.7 }, w: 0.8, x: 0.8 }, { name: 'tell: licks', s: { t: 0.7, want: 1 }, w: 0.8, x: 0.8, key: true }, { name: 'eat 0.35', s: { t: 0.7, eat: 0.35 }, w: 0.8, x: 0.9, key: true }, { name: 'swallow', s: { t: 0.7, eat: 0.8 }, w: 0.8, x: 0.8 }, { name: 'full', s: { t: 0.7, full: true }, w: 0.8, x: 0.8 }, { name: 'the next one gives', s: { t: 0.7, give: 0.55 }, w: 0.8, x: 0.9, key: true }]),
  leaves: thing(leaves.draw, [{ name: 'heaped', s: { t: 0.7 }, w: 1.7, key: true }, { name: 'a leaf lets go', s: { t: 1.6 }, w: 1.7 }, { name: 'burst 0.8', s: { t: 0.7, burst: 0.8 }, x: 1, w: 2.4, key: true }, { name: 'burst 0.4', s: { t: 0.7, burst: 0.4 }, x: 1.4, w: 2.8, up: 2.6 }, { name: 'empty', s: { t: 0.7, empty: true }, w: 1.7 }]),
  kite: thing(kite.draw, [{ name: 'slack', s: { t: 0.7 }, w: 3.9, up: 3.3, key: true }, { name: 'gust', s: { t: 0.72, gust: 1 }, w: 3.9, up: 3.3, key: true }]),
  cure: thing(cure.draw, [{ name: 'rocks on his heels', s: { t: 0.7 }, w: 1, x: 0.5 }, { name: 'tell: ahem', s: { t: 0.7, talk: 0.25 }, w: 1, x: 0.6, up: 2.5, key: true }, { name: 'breath', s: { t: 0.7, talk: 0.6, advice: 'breath' }, w: 1, x: 1.4, up: 2.6, key: true }, { name: 'water, with words', s: { t: 0.74, talk: 0.6, advice: 'water', says: 'Upside down!' }, w: 1, x: 2.1, up: 2.8 }, { name: 'fright', s: { t: 0.7, talk: 0.6, advice: 'fright' }, w: 1, x: 1.4, up: 2.6 }, { name: 'sugar', s: { t: 0.7, talk: 0.6, advice: 'sugar' }, w: 1, x: 1.4, up: 2.6 }, { name: 'headstand', s: { t: 0.7, talk: 0.6, advice: 'headstand' }, w: 1, x: 1.4, up: 2.6 }, { name: 'he did it', s: { t: 0.7, verdict: 'did' }, w: 1, x: 0.6 }, { name: 'he did not', s: { t: 0.7, verdict: 'didnt' }, w: 1, x: 0.5, key: true }]),
  trampoline: thing(trampoline.draw, [{ name: 'the ball shows it', s: { t: 0.35, shed: true }, w: 4, up: 2.6, key: true }, { name: 'ball down', s: { t: 1.1 }, w: 1.9 }, { name: 'press 1', s: { t: 0.7, press: 1 }, w: 1.9, key: true }, { name: 'squash 0.6: thrown', s: { t: 0.7, squash: 0.6, shed: true }, w: 4, up: 2.9, key: true }]),
  alarm: thing(alarm.draw, [{ name: 'asleep, armed', s: { t: 0.35 }, w: 2.6, key: true }, { name: 'alarm', s: { t: 0.7, alarm: 1 }, w: 2.6, x: 0.7, key: true }, { name: 'alarm, other lamp', s: { t: 0.87, alarm: 1 }, w: 2.6, x: 0.7 }, { name: 'ashamed', s: { t: 0.7, shame: 1 }, w: 2.6 }]),
  boom: thing(boom.draw, [{ name: 'down: duck', s: { t: 0.7 }, w: 2.9, x: 0.7, key: true }, { name: 'going up 0.5', s: { t: 0.7, up: 0.5 }, w: 2.9, x: 0.7, up: 2.6 }, { name: 'up', s: { t: 0.7, up: 1 }, w: 2.9, x: 0.7, up: 3, key: true }, { name: 'tell: warn', s: { t: 0.72, up: 1, warn: 1 }, w: 2.9, x: 0.7, up: 3, key: true }]),
  beachball: thing(beachball.draw, [{ name: 'high', s: { t: 0.7, y: 1.5, spin: 0.4, trail: [{ x: 0.9, y: 1.5 }, { x: 1.25, y: 1.15 }, { x: 1.5, y: 0.7 }] }, w: 1.8, up: 2.6, key: true }, { name: 'lands', s: { t: 0.7, y: 0, land: 0.5, spin: 1.5 }, w: 1.2 }, { name: 'low', s: { t: 0.7, y: 0.25, spin: 2.2, trail: [{ x: 0.85, y: 0.5 }, { x: 1.1, y: 0.38 }] }, w: 1.5, key: true }]),
  underpass: thing(underpass.draw, [{ name: 'the mouth and inside', s: { t: 0.7, len: 12, to: 7.4 }, w: 7, x: 0.3, up: 3.2, key: true }, { name: 'echo going out', s: { t: 0.7, len: 12, from: 0.6, to: 7.4, echo: 0.3, echoX: 3.6 }, w: 7, x: -0.6, up: 3.2 }, { name: 'echo coming back', s: { t: 0.7, len: 12, from: 0.6, to: 7.4, echo: 0.75, echoX: 3.6 }, w: 7, x: -0.6, up: 3.2, key: true }, { name: 'the end', s: { t: 0.7, len: 12, from: 7 }, w: 6, x: -6.7, up: 3.2 }]),
  bags: thing(bags.draw, [{ name: 'tell: offer', s: { t: 0.7 }, w: 1, x: 1, key: true }, { name: 'carried', s: { t: 0.7, mode: 'carried' }, w: 0.6, x: 0.6 }, { name: 'carried, heavy', s: { t: 0.85, mode: 'carried', heavy: 1 }, w: 0.6, x: 0.6, key: true }, { name: 'her door', s: { t: 0.7, mode: 'door' }, w: 1, x: 0.7 }, { name: 'thanks', s: { t: 0.7, mode: 'door', thanks: 1 }, w: 1, x: 1.2, key: true }]),
  scaffold: thing(scaffold.draw, [{ name: 'the high road', s: { t: 0.7, len: 7 }, w: 7.2, x: 0.3, up: 3, key: true }, { name: 'he landed on it', s: { t: 1.4, len: 7, bounce: 0.8, landX: 3 }, w: 7.2, x: 0.3, up: 3 }]),
  balloons: thing(balloons.draw, [{ name: 'tied', s: { t: 0.7 }, w: 0.9, x: 0.5, up: 2.6, key: true }, { name: 'held', s: { t: 0.9, held: true }, w: 0.7, x: 0.6, up: 2.6 }, { name: 'carrying: strain', s: { t: 0.7, held: true, strain: 1 }, w: 0.7, x: 0.6, up: 2.6, key: true }, { name: 'away 0.4', s: { t: 0.7, held: true, away: 0.4 }, w: 1.2, x: 0.6, up: 2.9 }]),
  duckling: thing(duckling.draw, [{ name: 'lost: peeps', s: { t: 0.2 }, w: 0.6, key: true }, { name: 'looks the other way', s: { t: 2.3 }, w: 0.6 }, { name: 'on his hat', s: { t: 0.7, mode: 'hat' }, w: 0.5 }, { name: 'on his hat, in the air', s: { t: 0.7, mode: 'hat', air: 1 }, w: 0.5, key: true }, { name: 'home 0.4', s: { t: 0.7, mode: 'home', p: 0.4 }, w: 1, x: 1.2, key: true }, { name: 'home', s: { t: 0.7, mode: 'home', p: 1 }, w: 1, x: 0.6 }]),
  bucket: thing(bucket.draw, [{ name: 'swings away', s: { t: 0.7, angle: 0.55, speed: 0.3 }, w: 1.6, x: 1.5, up: 3.1, key: true }, { name: 'coming through', s: { t: 0.7, angle: 0, speed: -1 }, w: 1.6, x: 1.5, up: 3.1, key: true }, { name: 'the other end', s: { t: 0.7, angle: -0.6, speed: 0 }, w: 1.6, x: 1.5, up: 3.1 }]),
  blower: thing(blower.draw, [{ name: 'hums', s: { t: 0.7 }, w: 1, x: 1.2 }, { name: 'tell: rev', s: { t: 0.7, rev: 1 }, w: 1, x: 1.3, key: true }, { name: 'on', s: { t: 0.7, on: 1, reach: 3 }, w: 1, x: 3.2, key: true }]),
  stairs: thing(stairs.draw, [{ name: 'the next one', s: { t: 0.7 }, w: 3.8, key: true }, { name: 'on step 2', s: { t: 0.7, lit: 2, since: 0.3 }, w: 3.8, key: true }, { name: 'on the way down', s: { t: 0.9, lit: 8, since: 0.6 }, w: 3.8 }]),
  photo: thing(photo.draw, [{ name: 'under the cloth', s: { t: 0.7 }, w: 1.3, x: 0.4 }, { name: 'tell: three', s: { t: 0.7, count: 3 }, w: 1.3, x: 0.4, up: 2.4, key: true }, { name: 'one', s: { t: 0.7, count: 1 }, w: 1.3, x: 0.4, up: 2.4 }, { name: 'flash', s: { t: 0.7, count: 1, flash: 0.5 }, w: 1.3, x: 0.8, up: 2.9, key: true }, { name: 'got it', s: { t: 0.7, got: 1 }, w: 1.3, x: 0.4, up: 2.4, key: true }]),
  geese: thing(geese.draw, [{ name: 'in a row', s: { t: 0.2 }, w: 2.3, key: true }, { name: 'she looks back', s: { t: 1.25 }, w: 2.3 }, { name: 'honk', s: { t: 0.7, honk: 1 }, w: 2.6, x: 0.9, key: true }]),
  scooters: thing(scooters.draw, [{ name: 'the first, rings', s: { t: 0.7, bell: 1 }, w: 1.4, key: true }, { name: 'the second', s: { t: 0.8, kid: 1 }, w: 1.4 }, { name: 'the third: whee', s: { t: 0.9, kid: 2, whee: 1 }, w: 1.4, key: true }]),
  paperboy: thing(paperboy.draw, [{ name: 'rides', s: { t: 0.7 }, w: 1.6 }, { name: 'tell: arm back', s: { t: 0.75, wind: 1, beat: 0.5 }, w: 1.6, key: true }, { name: 'thrown', s: { t: 0.8, wind: -1 }, w: 1.8, key: true }, { name: 'bundle flies', s: { t: 0.7, mode: 'bundle', y: 0.9, spin: 0.8 }, w: 0.6, up: 1.6 }, { name: 'bundle lands', s: { t: 0.7, mode: 'bundle', landed: 0.8 }, w: 0.7, key: true }]),
  steam: thing(steam.draw, [{ name: 'quiet', s: { t: 0.2 }, w: 1, up: 2.2 }, { name: 'peeks', s: { t: 1.7 }, w: 1, up: 2.2 }, { name: 'tell: rattles', s: { t: 0.7, puff: 0.2 }, w: 1, up: 2.2, key: true }, { name: 'puff', s: { t: 0.7, puff: 0.6 }, w: 1, up: 2.2, key: true }]),
  swing: thing(swing.draw, [{ name: 'comes back for him', s: { t: 0.7, angle: -0.5 }, w: 2.1, x: 1, up: 2.5, key: true }, { name: 'forward', s: { t: 0.7, angle: 0.7 }, w: 2.6, up: 2.5 }, { name: 'let go', s: { t: 0.7, angle: 0.9, thrown: 0.8 }, w: 2.8, up: 2.5, key: true }]),
  garage: thing(garage.draw, [{ name: 'shut', s: { t: 0.7, gap: 0 }, w: 1.6, up: 2.7 }, { name: 'going up: duck', s: { t: 0.7, gap: 0.7, dir: 1 }, w: 1.6, up: 2.7, key: true }, { name: 'up', s: { t: 0.7, gap: 1.6, dir: 0 }, w: 1.6, up: 2.7 }, { name: 'coming down', s: { t: 0.72, gap: 1.1, dir: -1 }, w: 1.6, up: 2.7, key: true }]),
  gnomes: thing(gnomes.draw, [{ name: 'to attention', s: { t: 0.7 }, w: 3.4, key: true }, { name: 'tell: the first sways', s: { t: 0.82, sway: 1 }, w: 3.4 }, { name: 'fall 2.5', s: { t: 0.7, fall: 2.5 }, w: 3.4, key: true }, { name: 'all down: a ramp', s: { t: 0.7, fall: 6 }, w: 3.6, key: true }]),
  otherhik: thing(otherhik.draw, [{ name: 'walks', s: { t: 0.7 }, w: 0.8, x: 0.7, key: true }, { name: 'tell: sees him', s: { t: 0.7, meet: 1 }, w: 0.8, x: 0.7 }, { name: 'the hiccup they share', s: { t: 0.7, meet: 1, hic: 0.5 }, w: 0.8, x: 0.7, up: 2.4, key: true }]),
  fog: thing(fog.draw, [{ name: 'he sees 3 m', s: { t: 0.7, view: { w: 7.5, h: 3 }, pings: [{ x: 5.6, k: 0.3 }] }, w: 7.4, x: 0, up: 3, key: true }, { name: 'thin, a sound up high', s: { t: 2, view: { w: 7.5, h: 3 }, thick: 0.5, pings: [{ x: 6, y: 1.8, k: 0.6 }] }, w: 7.4, x: 0, up: 3 }]),
  bus: thing(bus.draw, [{ name: 'doors open', s: { t: 0.7, doors: 1 }, w: 5.6, x: 0.6, up: 2.8, key: true }, { name: 'tell: warn', s: { t: 0.7, doors: 1, warn: 1 }, w: 5.6, x: 0.6, up: 2.8 }, { name: 'half shut', s: { t: 0.7, doors: 0.5, warn: 1 }, w: 5.6, x: 0.6, up: 2.8 }, { name: 'shut', s: { t: 0.7 }, w: 5.6, x: 0.6, up: 2.8, key: true }]),
  drone: thing(drone.draw, [{ name: 'hovers, 5 left', s: { t: 0.7 }, w: 0.7, x: 0.7, up: 2.9, key: true }, { name: '2 left', s: { t: 0.95, left: 2 }, w: 0.7, x: 0.7, up: 2.9 }, { name: 'bonk', s: { t: 0.72, bonk: 0.8 }, w: 0.7, x: 0.7, up: 2.9, key: true }, { name: 'away 0.4', s: { t: 0.7, away: 0.4 }, w: 1.2, x: 0.7, up: 3.2 }]),
  bubble: thing(bubble.draw, [{ name: 'waits, with its pot', s: { t: 0.7, pot: true }, w: 1, x: 1.3, up: 2, key: true }, { name: 'floats', s: { t: 1.1, y: 0.9 }, w: 1, x: 0.9, up: 2.7, key: true }, { name: 'pop 0.4', s: { t: 0.7, y: 0.9, pop: 0.4 }, w: 1.3, x: 1.3, up: 3 }]),
  band: thing(band.draw, [{ name: 'tuba: high', s: { t: 0.7 }, w: 0.9, x: 0.6, up: 2.2, key: true }, { name: 'drum', s: { t: 0.72, who: 'drum' }, w: 0.9, x: 0.6 }, { name: 'flute: low', s: { t: 0.9, who: 'flute' }, w: 0.8, x: 0.6, key: true }, { name: 'tuba, he went over', s: { t: 0.8, awe: 1 }, w: 0.9, x: 0.8, up: 2.4 }]),
  castle: thing(castle.draw, [{ name: 'breathes, first star', s: { t: 0.7 }, w: 3.9, up: 2.8, key: true }, { name: 'second landing', s: { t: 0.7, spot: 1, press: 1, done: 1 }, w: 3.9, up: 2.8, key: true }]),
  carpet: thing(carpet.draw, [{ name: 'tell: it comes rolling', s: { t: 0.7, len: 2.5 }, w: 0.6, x: 3.2, key: true }, { name: 'nearly out', s: { t: 0.7, len: 4.4, full: 5 }, w: 0.6, x: 4.9 }, { name: 'he is on it', s: { t: 0.7, len: 5, full: 5, on: 1 }, w: 0.6, x: 5.4, key: true }]),
  feather: thing(feather.draw, [{ name: 'the fight', s: { t: 0.7 }, w: 1.3, x: 1.8, up: 3.1, key: true }, { name: 'a face', s: { t: 1.5 }, w: 1.3, x: 1.8, up: 3.1 }, { name: 'the one that finds him', s: { t: 0.7, mode: 'feather', y: 1.2 }, w: 0.6, x: 0.6 }, { name: 'tickle', s: { t: 0.72, mode: 'feather', y: 0.8, tickle: 1 }, w: 0.6, x: 0.8, key: true }]),
  plank: thing(plank.draw, [{ name: 'over the trench', s: { t: 0.7 }, w: 5, x: 0.9, key: true }, { name: 'he is on it', s: { t: 0.7, hikX: 1.6 }, w: 5, x: 0.9 }, { name: 'a small one got out: wobble', s: { t: 0.74, hikX: 2.4, wobble: 1 }, w: 5, x: 0.9, key: true }]),
  revolving: thing(revolving.draw, [{ name: 'far side open', s: { t: 0.7, turn: 0.1 }, w: 2, up: 2.7, key: true }, { name: 'shut to the far side', s: { t: 0.7, turn: 0.8 }, w: 2, up: 2.7, key: true }, { name: 'put out right', s: { t: 0.7, turn: 0.2, spat: 1 }, w: 2.2, up: 2.7 }, { name: 'put out wrong', s: { t: 0.7, turn: 1.7, spat: 1, wrong: true }, w: 2, x: 0.8, up: 2.7 }]),
  fountain: thing(fountain.draw, [{ name: 'quiet', s: { t: 0.7, jets: [0, 0, 0] }, w: 3.5 }, { name: 'tell: the first fills its cheeks', s: { t: 0.7, jets: [0.2, 0, 0] }, w: 3.5, key: true }, { name: 'one up, the next fills', s: { t: 0.7, jets: [1, 0.15, 0] }, w: 3.5, key: true }, { name: 'in turn', s: { t: 0.7, jets: [0.4, 1, 0.2] }, w: 3.5 }]),
  springs: thing(springs.draw, [{ name: 'the pair', s: { t: 0.7 }, w: 0.8, key: true }, { name: 'a beat on', s: { t: 0.95 }, w: 0.8 }, { name: 'worn', s: { t: 0.7, mode: 'worn' }, w: 0.4, x: 0.4 }, { name: 'worn, landing', s: { t: 0.7, mode: 'worn', squash: 1 }, w: 0.4, x: 0.4, key: true }]),
  walkway: thing(walkway.draw, [{ name: 'runs', s: { t: 0.7, len: 6 }, w: 6.6, x: 0.6, key: true }, { name: 'he is on it', s: { t: 0.83, len: 6, on: 1 }, w: 6.6, x: 0.6 }]),
  wedding: thing(wedding.draw, [{ name: 'the table, rice', s: { t: 0.7, rice: 1 }, w: 6.9, x: 0.9, up: 2.9, key: true }, { name: 'he runs along it', s: { t: 0.75, hikX: 2.9 }, w: 6.9, x: 0.9, up: 2.9 }, { name: 'into the cake 0.5', s: { t: 0.7, hikX: 5.4, cake: 0.5 }, w: 7.6, x: 0.2, up: 2.9, key: true }, { name: 'cake 1', s: { t: 0.7, cake: 1 }, w: 7.6, x: 0.2, up: 2.9 }, { name: 'kept picture: what stays', s: { t: 0.7, part: 'still', calm: true }, w: 6.9, x: 0.9, up: 2.9 }, { name: 'and what is drawn over it', s: { t: 0.7, part: 'live', rice: 1, hikX: 2.9 }, w: 6.9, x: 0.9, up: 2.9 }]),
  crystal: thing(crystal.draw, [{ name: 'counting', s: { t: 0.7 }, w: 3.4, up: 2.9, key: true }, { name: 'tell: it rings', s: { t: 0.72, ring: 0.9 }, w: 3.4, up: 2.9, key: true }, { name: 'one broken, he comes', s: { t: 0.7, broken: 1, out: 0.5 }, w: 3.4, up: 2.9 }, { name: 'out, sweeping', s: { t: 0.74, broken: 3, out: 1 }, w: 3.4, up: 2.9, key: true }]),
  sweeper: thing(sweeper.draw, [{ name: 'comes from behind', s: { t: 0.7 }, w: 4, x: 0.2, up: 2.7, key: true }, { name: 'tell: near', s: { t: 0.78, near: 1 }, w: 4.6, x: 0.2, up: 2.7, key: true }, { name: 'gulp 0.4', s: { t: 0.7, gulp: 0.4 }, w: 4, x: 0.6, up: 2.9 }, { name: 'gulp 0.85: the hat', s: { t: 0.7, gulp: 0.85 }, w: 4, x: 0.9, up: 3.3, key: true }]),
  drawbridge: thing(drawbridge.draw, [{ name: 'shut', s: { t: 0.7 }, w: 5.5, x: 0.9, up: 3, key: true }, { name: 'tell: warn', s: { t: 0.7, warn: 1 }, w: 5.5, x: 0.9, up: 3 }, { name: 'gap 0.8, boat comes', s: { t: 0.7, gap: 0.8, boat: 0.2 }, w: 5.5, x: 0.9, up: 3, key: true }, { name: 'gap 2.4, boat through', s: { t: 0.9, gap: 2.4, boat: 0.6 }, w: 5.5, x: 0.9, up: 3, key: true }]),
  snail: thing(snail.draw, [{ name: 'comes up', s: { t: 0.7 }, w: 0.7, key: true }, { name: 'level: looks', s: { t: 0.9, pass: 0.35 }, w: 0.7, x: 0.7, key: true }, { name: 'past', s: { t: 1.1, pass: 1 }, w: 0.7, x: 0.7 }, { name: 'shy', s: { t: 0.7, shy: 1 }, w: 0.7 }]),
  torch: thing(torch.draw, [{ name: 'sweeps: far', s: { t: 0.7, spot: -4.2 }, w: 1, x: 5.2, key: true }, { name: 'tell: comes nearer', s: { t: 0.9, spot: -2.2 }, w: 1, x: 5.2 }, { name: 'on him', s: { t: 0.7, spot: -1.4, on: 1 }, w: 1, x: 2.6, key: true }, { name: 'sober: a nod', s: { t: 0.72, spot: -1.4, ok: 1 }, w: 1, x: 2.6 }, { name: 'a hiccup in the light', s: { t: 0.74, spot: -1.4, on: 1, not: 1 }, w: 1, x: 2.6, key: true }]),
  yesterday: thing(yesterday.draw, [{ name: 'walks ahead', s: { t: 0.7 }, w: 0.8, x: 0.8, key: true }, { name: 'tell: the same stumble', s: { t: 0.7, trip: 0.5 }, w: 0.9, x: 0.8 }, { name: 'sits where it ended', s: { t: 0.7, fall: 1 }, w: 0.9, x: 0.8, key: true }, { name: 'lifts his hat', s: { t: 0.7, fall: 1, seen: 1 }, w: 0.9, x: 0.8, key: true }, { name: 'fade 0.5', s: { t: 0.7, fall: 1, seen: 1, fade: 0.5 }, w: 0.9, x: 0.8 }]),
  moles: thing(moles.draw, [{ name: 'tell: crack', s: { t: 0.7, crack: 0.8 }, w: 1, x: 0.6, key: true }, { name: 'pop 0.4', s: { t: 0.7, pop: 0.4 }, w: 1, x: 0.6 }, { name: 'out', s: { t: 0.75, pop: 1 }, w: 1, x: 0.6, key: true }, { name: 'carries him', s: { t: 0.7, pop: 1, load: 1 }, w: 1, x: 0.6, key: true }, { name: 'the heap stays', s: { t: 0.7, pop: 0.3 }, w: 1, x: 0.6 }]),
  drum: thing(drum.draw, [{ name: 'the beater up', s: { t: 0.7, beat: 0.4 }, w: 3.5, x: 0.7, key: true }, { name: 'the blow', s: { t: 0.7, beat: 0.04 }, w: 3.5, x: 0.7 }, { name: 'first landing', s: { t: 0.7, beat: 0.1, spot: 0, hit: 0.25 }, w: 3.5, x: 0.7 }, { name: 'third, all on the beat', s: { t: 0.7, beat: 0.2, spot: 2, hit: 0.5, level: 3, done: 2 }, w: 3.5, x: 0.7, up: 2.4, key: true }]),
  wind: thing(wind.draw, [{ name: 'against him', s: { t: 0.7, wind: -1 }, w: 1.9, x: 1.9, up: 3.3, key: true }, { name: 'weak, with him', s: { t: 0.8, wind: 0.4 }, w: 1.9, x: 1.9, up: 3.3 }, { name: 'tell: turns', s: { t: 0.7, wind: -1, turn: 0.5 }, w: 1.9, x: 1.9, up: 3.3, key: true }, { name: 'gust, with him', s: { t: 0.7, mode: 'gust', wind: 1, len: 6 }, w: 6, x: 0.2, up: 2.6, key: true }]),
  roofs: thing(roofs.draw, [{ name: 'parked, asleep', s: { t: 0.7 }, w: 4, x: 0.8, key: true }, { name: 'the blue one', s: { t: 1.5, kind: 1 }, w: 4, x: 0.2, up: 2.3 }, { name: 'he is on the green one', s: { t: 0.7, kind: 2, awake: 1, press: 1, pressX: 0.6 }, w: 4, x: 0.2, key: true }]),
  followers: thing(followers.draw, [{ name: 'the cat', s: { t: 0.7 }, w: 0.8, x: 0.4, key: true }, { name: 'he is in the air', s: { t: 0.8, air: 1 }, w: 0.8, x: 0.4 }, { name: 'the cat helps', s: { t: 0.75, help: 1 }, w: 0.9, x: 0.6, key: true }, { name: 'waits', s: { t: 0.7, leave: 1 }, w: 0.8, x: 0.4 }, { name: 'the duckling', s: { t: 0.7, who: 'duckling' }, w: 0.5, x: 0.3 }, { name: 'warns', s: { t: 0.7, who: 'duckling', help: 1 }, w: 0.7, x: 0.3, key: true }, { name: 'the snail', s: { t: 0.7, who: 'snail' }, w: 0.6, x: 0.6, key: true }, { name: 'joins', s: { t: 0.7, who: 'snail', join: 0.5 }, w: 0.6, x: 0.6 }]),
  icecream: thing(icecream.draw, [{ name: 'tell: four notes', s: { t: 0.7 }, w: 3.7, up: 3.3, key: true }, { name: 'the second sounds, first was hit', s: { t: 0.75, note: 1, beat: 0.3, hit: 1 }, w: 3.7, up: 3.3, key: true }, { name: 'the last, hit now', s: { t: 0.8, note: 3, beat: 0.3, hit: 13 }, w: 3.7, up: 3.3 }, { name: 'on his hat: 2', s: { t: 0.7, mode: 'hat', count: 2 }, w: 0.4, x: 0.4, up: 1 }, { name: 'on his hat: 4', s: { t: 0.7, mode: 'hat', count: 4 }, w: 0.4, x: 0.4, up: 1 }]),
  skates: thing(skates.draw, [{ name: 'the pair', s: { t: 0.7 }, w: 0.9, key: true }, { name: 'a beat on', s: { t: 1 }, w: 0.9 }, { name: 'worn', s: { t: 0.7, mode: 'worn' }, w: 0.5, x: 0.6 }, { name: 'worn, landing', s: { t: 0.7, mode: 'worn', land: 0.4 }, w: 0.5, x: 0.6, key: true }, { name: 'rolls off', s: { t: 0.7, mode: 'worn', off: 0.6 }, w: 1.4, x: 0.6 }]),
  film: thing(film.draw, [{ name: 'take 1', s: { t: 0.7 }, w: 4.4, x: 0.3, up: 3, key: true }, { name: 'tell: clap, quiet', s: { t: 0.75, clap: 0.8, quiet: 1 }, w: 4.4, x: 0.3, up: 3, key: true }, { name: 'too loud', s: { t: 0.7, clap: 1, loud: 0.5 }, w: 4.4, x: 0.3, up: 3.2 }, { name: 'take 2', s: { t: 0.9, take: 2 }, w: 4.4, x: 0.3, up: 3, key: true }]),
  marathon: thing(marathon.draw, [{ name: 'number 1', s: { t: 0.7, n: 1 }, w: 0.7, x: 0.5, key: true }, { name: '2, his watch', s: { t: 0.8, n: 2 }, w: 0.7, x: 0.5 }, { name: '5: small', s: { t: 0.9, n: 5 }, w: 0.7, x: 0.5 }, { name: '13: as a bin', s: { t: 0.7, n: 13 }, w: 0.7, x: 0.5, key: true }, { name: '24, tired', s: { t: 0.75, n: 24, tired: 1 }, w: 0.7, x: 0.5 }, { name: '8, he went over', s: { t: 0.7, n: 8, awe: 1 }, w: 0.7, x: 0.5 }, { name: '30: the last', s: { t: 0.7, n: 30, tired: 0.6 }, w: 0.8, x: 0.5, up: 2.3, key: true }]),
  arcade: thing(arcade.draw, [{ name: 'the ribbon up, the ceiling', s: { t: 0.7, len: 7.6, hikX: 3.4 }, w: 7.7, x: 0.1, up: 3.6, key: true }]),
  zebra: thing(zebra.draw, [{ name: 'waits for green', s: { t: 0.7 }, w: 2.9, x: 0.6, key: true }, { name: 'tell: wary', s: { t: 0.7, wary: 1 }, w: 2.9, x: 0.9, key: true }, { name: 'kick 0.3', s: { t: 0.7, wary: 1, kick: 0.3 }, w: 2.9, x: 1.2, key: true }, { name: 'afterwards', s: { t: 0.7, kick: 0.9 }, w: 2.9, x: 0.6 }]),
  neon: thing(neon.draw, [{ name: 'hums', s: { t: 0.7 }, w: 3.7, up: 3.7, key: true }, { name: 'tell: the H flickers', s: { t: 0.72, flick: [0.6, 0, 0] }, w: 3.7, up: 3.7 }, { name: 'H down, I falls, K flickers', s: { t: 0.7, drop: [1, 0.6, 0], flick: [0, 0, 0.5] }, w: 3.7, up: 3.7, key: true }, { name: 'all down', s: { t: 0.78, drop: [1, 1, 1] }, w: 3.7, up: 3.7, key: true }]),
  musician: thing(musician.draw, [{ name: 'waits on his case', s: { t: 0.7, wait: true }, w: 1.6, x: 0.4, up: 2.3, key: true }, { name: 'tell: ready', s: { t: 0.7, wait: true, ready: 1 }, w: 1.6, x: 0.4, up: 2.3 }, { name: 'walks, the beat', s: { t: 0.7, beat: 4.05 }, w: 1.4, x: 0.6, up: 2.3, key: true }, { name: 'between beats, glad', s: { t: 0.7, beat: 4.5, glad: 1 }, w: 1.4, x: 0.6, up: 2.3 }, { name: 'he fell', s: { t: 0.7, beat: 4.5, stop: 1 }, w: 1.4, x: 0.6, up: 2.3, key: true }]),
  gum: thing(gum.draw, [{ name: 'blows a bubble', s: { t: 0.7 }, w: 0.5, key: true }, { name: 'down again', s: { t: 2.6 }, w: 0.5 }, { name: 'on a string', s: { t: 0.7, mode: 'string', foot: { x: 0.7, y: 0.2 } }, w: 1.2, x: 0.5 }, { name: 'tight: it holds him', s: { t: 0.7, mode: 'string', foot: { x: 1.1, y: 0.45 }, tight: 1 }, w: 1.5, x: 0.5, key: true }, { name: 'snap 0.3', s: { t: 0.7, mode: 'string', foot: { x: 1.3, y: 0.9 }, snap: 0.3 }, w: 1.6, x: 0.5, up: 1.6, key: true }]),
  owl: thing(owl.draw, [{ name: 'looks about', s: { t: 0.7 }, w: 0.8, x: 0.6, up: 2.7, key: true }, { name: 'head right round', s: { t: 2.2 }, w: 0.8, x: 0.6, up: 2.7 }, { name: 'tell: breath', s: { t: 0.7, breath: 1 }, w: 0.8, x: 0.7, up: 2.9, key: true }, { name: 'hoot 0.5', s: { t: 0.7, breath: 1, hoot: 0.5, says: 'HOO' }, w: 0.8, x: 2.6, up: 2.9, key: true }, { name: 'pleased', s: { t: 0.7, after: 1 }, w: 0.8, x: 0.6, up: 2.7 }]),
  cold: thing(cold.draw, [{ name: 'the corner', s: { t: 0.7 }, w: 1.6, x: 1.2, up: 3, key: true }, { name: 'it has him', s: { t: 0.9, reach: 1 }, w: 1.6, x: 2.2, up: 3 }, { name: 'breath 1', s: { t: 0.7, mode: 'breath', n: 1, k: 0.4 }, w: 0.9, x: 0.4, up: 1.2 }, { name: 'breath 2', s: { t: 0.7, mode: 'breath', n: 2, k: 0.5 }, w: 0.9, x: 0.4, up: 1.2 }, { name: 'breath 3: two in it', s: { t: 0.7, mode: 'breath', n: 3, k: 0.6 }, w: 0.9, x: 0.4, up: 1.2, key: true }, { name: 'burst', s: { t: 0.7, mode: 'breath', n: 3, k: 0.7, burst: 1 }, w: 1.1, x: 0.4, up: 1.4 }]),
  scarecrow: thing(scarecrow.draw, [{ name: 'in the garden', s: { t: 0.7 }, w: 0.9, x: 1.4, up: 2.7, key: true }, { name: 'a neighbour greets it', s: { t: 0.9, greet: 1, says: 'Evening, Hik!' }, w: 0.9, x: 3.2, up: 2.9, key: true }]),
  queue: thing(queue.draw, [{ name: '0: the paper', s: { t: 0.7, n: 0 }, w: 0.6, x: 0.3, key: true }, { name: '1', s: { t: 0.7, n: 1 }, w: 0.6, x: 0.2 }, { name: '2', s: { t: 0.7, n: 2 }, w: 0.6, x: 0.2, key: true }, { name: '3', s: { t: 0.7, n: 3 }, w: 0.6, x: 0.2 }, { name: '4', s: { t: 0.7, n: 4 }, w: 0.6, x: 0.2 }, { name: '5', s: { t: 0.7, n: 5 }, w: 0.6, x: 0.2 }, { name: 'the door', s: { t: 0.7, n: 'door', open: 1 }, w: 1.4, x: 0.6, up: 2.7, key: true }, { name: '0 he joined', s: { t: 0.7, n: 0, join: 1 }, w: 0.6, x: 0.5 }, { name: '1 tut', s: { t: 0.7, n: 1, tut: 1 }, w: 0.6, x: 0.5 }, { name: '4 tut', s: { t: 0.7, n: 4, tut: 1 }, w: 0.6, x: 0.5, key: true }, { name: '3 steps up', s: { t: 0.7, n: 3, step: 0.5 }, w: 0.6, x: 0.3 }]),
  statue: thing(statue.draw, [{ name: 'at 5000 m: 1 m', s: { t: 0.7, h: 1 }, w: 0.9, x: 0.5, key: true }, { name: 'he hops it', s: { t: 0.72, h: 1, scare: 0.8 }, w: 0.9, x: 0.5, up: 2.2 }, { name: 'record 9000: 1.4 m', s: { t: 1.4, h: 1.4, stars: 5, proud: 1 }, w: 0.9, x: 0.5, key: true }]),
  lampsabed: thing(lampsabed.draw, [{ name: 'asleep', s: { t: 0.7 }, w: 2.6, x: 0.6, key: true }, { name: 'breathes out', s: { t: 2.6 }, w: 2.6, x: 0.6 }, { name: 'he goes over: one eye', s: { t: 0.7, stir: 1 }, w: 2.6, x: 0.6, key: true }]),
  moon: thing(moon.draw, [{ name: 'looks', s: { t: 0.7 }, w: 1.6, x: 0.9, up: 2.9, key: true }, { name: 'he ducks under', s: { t: 0.9, duck: 1, hikDx: -0.2 }, w: 1.6, x: 0.9, up: 2.9, key: true }, { name: 'bonk 0.3', s: { t: 0.7, bonk: 0.3 }, w: 1.6, x: 0.9, up: 2.9 }]),
  hand: thing(hand.draw, [{ name: 'sets out a bin', s: { t: 0.7, what: 'bin', done: 0.02 }, w: 2.6, x: 0.5, up: 2.6, key: true }, { name: 'half a bin', s: { t: 0.75, what: 'bin', done: 0.5 }, w: 2.6, x: 0.5, up: 2.8, key: true }, { name: 'a barrier, 0.4', s: { t: 0.7, what: 'barrier', done: 0.4 }, w: 2.6, x: 0.5, up: 3 }, { name: 'a lamp, 0.7', s: { t: 0.7, what: 'lamp', done: 0.7 }, w: 3.2, x: 0.5, up: 3.6 }, { name: 'a hole', s: { t: 0.7, what: 'hole', done: 0.6 }, w: 3, x: 0.5, up: 2 }, { name: 'a cone, done: away', s: { t: 0.7, what: 'cone', done: 1, away: 0.7 }, w: 2.6, x: 0.5, up: 2.8, key: true }]),
  eraser: thing(eraser.draw, [{ name: 'rubs', s: { t: 0.7, gone: 2.2, h: 2.9 }, w: 0.8, x: 2.4, up: 2.9, key: true }, { name: 'near', s: { t: 0.78, gone: 2.2, h: 2.9, near: 1 }, w: 0.8, x: 2.4, up: 2.9, key: true }, { name: 'got 0.6', s: { t: 0.7, gone: 2.2, h: 2.9, got: 0.6 }, w: 2, x: 2.4, up: 2.9 }]),
  desk: thing(desk.draw, [{ name: 'the paper ends', s: { t: 0.7, what: 'edge', len: 3, room: 2.2 }, w: 3, x: 0.8, key: true }, { name: 'the ruler', s: { t: 0.7, what: 'ruler', len: 4 }, w: 4.1, x: 0.4, key: true }, { name: 'the sharpener', s: { t: 2.2, what: 'sharpener' }, w: 1.5, x: 0.6, key: true }, { name: 'it chews', s: { t: 0.9, what: 'sharpener', chew: 0.5 }, w: 1.5, x: 0.6 }, { name: 'the cup: a drop swells', s: { t: 0.7, what: 'cup', drop: 0.5 }, w: 4.6, x: 0.2, up: 3.8, key: true }, { name: 'it falls', s: { t: 0.9, what: 'cup', drop: 0.85 }, w: 4.6, x: 0.2, up: 3.8 }, { name: 'splash', s: { t: 0.9, what: 'cup', splash: 0.4 }, w: 4.6, x: 0.2, up: 3.8 }]),
  everything: thing(everything.draw, [{ name: 'the banner: 23', s: { t: 0.7, count: 23 }, w: 3.5, x: 0.3, up: 3.3, key: true }, { name: '57', s: { t: 1.1, count: 57 }, w: 3.5, x: 0.3, up: 3.3 }, { name: 'a tag', s: { t: 0.7, what: 'tag', n: 7 }, w: 0.4, x: 0.4, up: 0.9, key: true }, { name: 'tag, hit', s: { t: 0.7, what: 'tag', n: 12, hit: 0.5 }, w: 0.5, x: 0.5, up: 0.9 }, { name: 'the rope', s: { t: 0.7, what: 'rope' }, w: 1.6, x: 0.2, key: true }]),
  preben: thing(preben.draw, [{ name: 'walks, a tree in each fist', s: { t: 0.7 }, w: 1.5, x: 1.5, up: 3.7, key: true }, { name: 'tell: hm?', s: { t: 0.7, hm: 1 }, w: 1.5, x: 1.5, up: 3.7, key: true }, { name: 'turn 0.3', s: { t: 0.7, turn: 0.3 }, w: 1.5, x: 1.5, up: 3.7 }, { name: 'turn 0.5: duck', s: { t: 0.7, turn: 0.5 }, w: 1.5, x: 1.5, up: 3.7, key: true }, { name: 'turned', s: { t: 0.9, turn: 1 }, w: 1.5, x: 1.5, up: 3.7 }]),
  joggerwalks: thing(joggerwalks.draw, [{ name: 'walks', s: { t: 0.7 }, w: 0.7, x: 0.5, key: true }, { name: 'Morning', s: { t: 0.9, speak: 0.5, says: 'Morning.' }, w: 0.7, x: 2, up: 2.3, key: true }, { name: 'tell: a start', s: { t: 0.7, start: 0.25 }, w: 0.7, x: 0.5 }, { name: 'three steps', s: { t: 0.7, start: 0.5 }, w: 0.7, x: 0.5, key: true }, { name: 'no', s: { t: 0.7, start: 0.95 }, w: 0.7, x: 0.7 }]),
  house: thing(house.draw, [{ name: 'comes the other way', s: { t: 0.7, hop: 0.5 }, w: 6.3, x: 0.3, up: 5.3, key: true }, { name: 'lands', s: { t: 0.9, hop: 0.97 }, w: 6.3, x: 0.3, up: 5.3 }, { name: 'they pass: her eyes come down', s: { t: 0.7, hop: 0.3, pass: 0.5 }, w: 6.3, x: 0.3, up: 5.3, key: true }, { name: 'gone by', s: { t: 0.7, hop: 0.6, pass: 1, gone: 1 }, w: 6.3, x: 0.3, up: 5.3 }, { name: 'early in the night', s: { t: 0.7, hop: 0.4, night: 1 }, w: 6.3, x: 0.3, up: 5.3 }]),
};
// for the picture board only: the seesaw with a cone on its far end, as the game will stand one there
function withLoad(ctx: Ctx, s: seesaw.SeesawState): void {
  seesaw.draw(ctx, s); if ((s.fling ?? 0) > 0.5) return;
  const at = seesaw.seatOf(s, 'far'), k = start(ctx, s, 5), fl = s.fling ?? 0; ctx.translate(at.x * 100, -at.y * 100 - fl * 90); ctx.rotate(at.rot); ctx.translate(-25, 0);
  cone(k.p, { act: fl ? 1 : 0, t: s.t, y: fl ? 1 : 0 }, { lw: k.w, t: s.t, step: 0, calm: k.calm, night: 1, hikDx: 1, tr: (x) => x, ink: k.p.ink, biro: false }, false); k.end();
}
function withJogger(ctx: Ctx, s: lead.LeadState): void {
  lead.draw(ctx, s);
  const k = start(ctx, s, 9), o: ObstacleView = { key: 1, id: 'jogger', x: 0, w: 0.5, lo: 0, hi: 1.25, t: s.t, act: 0 }; ctx.translate((s.gap ?? 1.6) * 100, 0);
  jogger(k.p, o, { lw: k.w, t: s.t, step: 0, calm: k.calm, night: 1, hikDx: 1, tr: (x) => x, ink: k.p.ink, biro: false }); k.end();
}
