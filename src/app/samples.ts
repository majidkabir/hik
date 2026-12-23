/** The last so many measurements, in milliseconds. */
export interface Samples { add(ms: number): void; read(): { median: number; slow: number; worst: number; count: number }; clear(): void }

export function createSamples(most: number): Samples {
  let list: number[] = [];
  return {
    add(ms) { list.push(ms); if (list.length > most) list.shift(); },
    read() {
      const all = [...list].sort((a, b) => a - b), at = (p: number): number => all[Math.min(all.length - 1, Math.floor(p * all.length))] ?? 0;
      return { median: at(0.5), slow: at(0.95), worst: at(1), count: all.length };
    },
    clear() { list = []; },
  };
}
