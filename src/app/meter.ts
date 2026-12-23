/** Remembers how long the last frames took, in milliseconds. */
export interface Meter { frame(now: number): void; read(): { median: number; slow: number; worst: number; count: number }; clear(): void }

const LAST = 3600, PAUSE = 400; // a minute of frames; anything longer than this was a pause

export function createMeter(): Meter {
  let took: number[] = [], last = 0;
  return {
    frame(now) {
      const ms = now - last;
      if (last && ms > 0 && ms < PAUSE) took.push(ms);
      if (took.length > LAST) took.shift();
      last = now;
    },
    read() {
      const all = [...took].sort((a, b) => a - b), at = (p: number): number => all[Math.min(all.length - 1, Math.floor(p * all.length))] ?? 0;
      return { median: at(0.5), slow: at(0.95), worst: at(1), count: all.length };
    },
    clear() { took = []; last = 0; },
  };
}

/** ?fps=1: median, 95th percentile and worst frame since the page was opened, for the test on a real phone. */
export function showMeter(frame: HTMLElement, meter: Meter, sharpness: () => number): void {
  const out = document.createElement('output');
  out.style.cssText = 'position:absolute;left:8px;top:60px;z-index:9;padding:2px 6px;background:#fff;color:#000;font:12px/1.3 monospace;pointer-events:none';
  frame.append(out);
  setInterval(() => { const { median, slow, worst, count } = meter.read(); out.value = `${median.toFixed(1)} / ${slow.toFixed(1)} / ${worst.toFixed(0)} ms  ×${sharpness()}  ${count}`; }, 500);
}
