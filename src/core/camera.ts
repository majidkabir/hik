// How much street is on the screen, and where Hik stands in it. At his house the street widens, and he gets a little ahead, so that we see her.
import { clamp, lerp, smooth, walkSpeed } from './physics';
import type { Run, Visit } from './run';
import { CAMERA, HOUSE } from './tuning';
import { doormatOf } from './visit';

/** Between two doors. */
export const streetWidth = (x: number): number => Math.max(lerp(CAMERA.near, CAMERA.far, clamp(x / CAMERA.farAt)), walkSpeed(x) * CAMERA.sees / (1 - CAMERA.hik));

/** World x at the left edge, and how many metres can be seen. */
export function camera(run: Run): { left: number; width: number } {
  const { x } = run.body, v = run.visit, width = lerp(streetWidth(x), CAMERA.wide, v ? widening(v, x) : 0);
  return { left: x - ((v ? place(v) : CAMERA.hik) + CAMERA.waits * smooth(run.waits)) * width, width };
}
/** Seconds since the landing behind the house, however often he has hopped since. */
export const sinceDoor = (v: Visit): number => (v.since ?? 0) - HOUSE.flight;

/** 0 at the gate, 1 from the doormat on, and back to 0 after the landing. The very first door is seen whole from the start. */
function widening(v: Visit, x: number): number {
  if (v.landed) return 1 - smooth(sinceDoor(v) / CAMERA.narrows);
  const soFar = v.walk ? 1 : smooth(((v.since === undefined ? x : v.hicAt) - v.from) / (doormatOf(v.door) - v.from));
  return v.since === undefined ? soFar : lerp(soFar, 1, smooth(v.since / HOUSE.flight)); // it may have come out long before the doormat
}
/** One soft swing to the right while he flies, and one back while he walks on. */
function place(v: Visit): number {
  if (v.landed) return lerp(CAMERA.atHouse, CAMERA.hik, smooth(sinceDoor(v) / CAMERA.home));
  return lerp(CAMERA.hik, CAMERA.atHouse, smooth((v.since ?? 0) / HOUSE.flight));
}
