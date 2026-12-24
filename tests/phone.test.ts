// The copy of the save that lives where the system does not clear it.
import { beforeEach, expect, it, vi } from 'vitest';
import { KEY } from '../src/app/saves';

const disk = vi.hoisted(() => ({ value: null as string | null, after: 0 }));
vi.mock('@capacitor/app', () => ({ App: { addListener() {} } }));
vi.mock('@capacitor/haptics', () => ({ Haptics: {}, ImpactStyle: {} }));
vi.mock('@capacitor/preferences', () => ({ Preferences: {
  get: () => new Promise(done => { setTimeout(() => done({ value: disk.value }), disk.after); }),
  set: async ({ value }: { value: string }) => { disk.value = value; },
} }));
const OLD = '{"version":1,"best":212}', NEW = '{"version":1,"best":0}';
beforeEach(() => {
  vi.resetModules(); vi.useFakeTimers(); disk.value = OLD; disk.after = 0;
  let kept: Record<string, string> = {}; vi.stubGlobal('localStorage', { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => { kept[k] = v; }, clear() { kept = {}; } });
  return () => { vi.useRealTimers(); vi.unstubAllGlobals(); };
});

it('is put back when the other one is gone, or broken', async () => {
  for (const left of [undefined, '{"version":1,"be']) {
    vi.resetModules(); localStorage.clear(); if (left) localStorage.setItem(KEY, left);
    const { restoreSave } = await import('../src/app/phone'), late = vi.fn(), done = restoreSave(late);
    await vi.advanceTimersByTimeAsync(10); await done;
    expect(localStorage.getItem(KEY)).toBe(OLD); expect(late).not.toHaveBeenCalled();
  }
});
it('is not written over before it has been read, and still counts when it comes late', async () => {
  disk.after = 3000;
  const { copySave, restoreSave } = await import('../src/app/phone'), late = vi.fn(), done = restoreSave(late);
  await vi.advanceTimersByTimeAsync(1100); await done; // the game does not wait any longer
  localStorage.setItem(KEY, NEW); await copySave(NEW); expect(disk.value).toBe(OLD);
  await vi.advanceTimersByTimeAsync(2000); expect(late).toHaveBeenCalledOnce(); expect(localStorage.getItem(KEY)).toBe(OLD);
  await copySave(NEW); expect(disk.value).toBe(NEW);
});
