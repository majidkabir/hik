// How much street is on the screen, and where Hik stands in it. At his house he may run ahead of the camera, so that we see her.
import { clamp, lerp, smooth } from './physics';
import type { Run } from './run';
import { CAMERA, HOUSE } from './tuning';

export const streetWidth = (x: number): number => lerp(CAMERA.near, CAMERA.far, clamp(x / CAMERA.farAt));

/** World x at the left edge, for Hik at x. */
export function cameraLeft(run: Run, x = run.body.x): number {
  return x - place(run, x) * streetWidth(x);
}
function place(run: Run, x: number): number {
  const v = run.visit;
  if (!v) return CAMERA.hik;
  if (v.landed) {
    const t = run.body.sinceLand;
    return t < CAMERA.stay ? lerp(CAMERA.atHouse, CAMERA.follow, t / CAMERA.stay) : lerp(CAMERA.follow, CAMERA.hik, smooth((t - CAMERA.stay) / (CAMERA.back - CAMERA.stay)));
  }
  if (v.since !== undefined) return lerp(start(run, v.hicAt), CAMERA.atHouse, smooth((x - v.hicAt) / (v.door + HOUSE.landing - v.hicAt)));
  return start(run, x);
}
/** Before the very first door he stands further back. */
function start(run: Run, x: number): number {
  const v = run.visit!;
  return v.walk ? lerp(CAMERA.home, CAMERA.hik, clamp((x - v.from) / (v.door - v.from))) : CAMERA.hik;
}
